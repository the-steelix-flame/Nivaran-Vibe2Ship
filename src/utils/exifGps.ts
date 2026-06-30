/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ImageGeoData } from "../types";

/**
 * Extract GPS coordinates (latitude, longitude, and optional timestamp) from a JPEG ArrayBuffer.
 * This is a lightweight, pure TypeScript EXIF metadata parser.
 */
export function extractGpsFromJpeg(arrayBuffer: ArrayBuffer): ImageGeoData | null {
  try {
    const view = new DataView(arrayBuffer);
    if (view.byteLength < 8) return null;

    // Check for JPEG SOI (Start Of Image) marker: 0xFFD8
    if (view.getUint16(0) !== 0xFFD8) {
      return null;
    }

    let offset = 2;
    let app1Offset = -1;

    while (offset < view.byteLength - 2) {
      const marker = view.getUint16(offset);
      const length = view.getUint16(offset + 2);

      // APP1 marker (EXIF) is 0xFFE1
      if (marker === 0xFFE1) {
        app1Offset = offset;
        break;
      }

      offset += 2 + length;
    }

    if (app1Offset === -1) return null;

    // Verify EXIF header ("Exif\0\0" -> 0x457869660000)
    const exifHeaderOffset = app1Offset + 4;
    if (view.getUint32(exifHeaderOffset) !== 0x45786966 || view.getUint16(exifHeaderOffset + 4) !== 0x0000) {
      return null;
    }

    // TIFF Header starts here
    const tiffHeaderOffset = exifHeaderOffset + 6;
    const littleEndian = view.getUint16(tiffHeaderOffset) === 0x4949; // "II" (Intel) or "MM" (Motorola)

    // Check TIFF magic number (0x002A)
    if (view.getUint16(tiffHeaderOffset + 2, littleEndian) !== 0x002A) {
      return null;
    }

    const firstIfdOffset = view.getUint32(tiffHeaderOffset + 4, littleEndian);
    let ifdOffset = tiffHeaderOffset + firstIfdOffset;

    let gpsIfdOffset = -1;

    // Read 0th IFD to find GPS Sub-IFD link
    if (ifdOffset + 2 < view.byteLength) {
      const numEntries = view.getUint16(ifdOffset, littleEndian);
      let entryOffset = ifdOffset + 2;

      for (let i = 0; i < numEntries; i++) {
        if (entryOffset + 12 > view.byteLength) break;
        const tag = view.getUint16(entryOffset, littleEndian);
        
        // 0x8825 is GPS Info IFD Pointer
        if (tag === 0x8825) {
          gpsIfdOffset = tiffHeaderOffset + view.getUint32(entryOffset + 8, littleEndian);
          break;
        }
        entryOffset += 12;
      }
    }

    if (gpsIfdOffset === -1 || gpsIfdOffset + 2 > view.byteLength) return null;

    // Read GPS IFD entries
    const numGpsEntries = view.getUint16(gpsIfdOffset, littleEndian);
    let gpsEntryOffset = gpsIfdOffset + 2;

    let latValue: number[] | null = null;
    let latRef = "N";
    let lngValue: number[] | null = null;
    let lngRef = "E";
    let dateStamp: string | null = null;
    let timeStamp: string | null = null;

    for (let i = 0; i < numGpsEntries; i++) {
      if (gpsEntryOffset + 12 > view.byteLength) break;
      const tag = view.getUint16(gpsEntryOffset, littleEndian);
      const type = view.getUint16(gpsEntryOffset + 2, littleEndian);
      const count = view.getUint32(gpsEntryOffset + 4, littleEndian);
      const valueOffset = gpsEntryOffset + 8;

      const getValPtr = () => {
        const val = view.getUint32(valueOffset, littleEndian);
        return tiffHeaderOffset + val;
      };

      if (tag === 1) { // GPSLatitudeRef
        latRef = String.fromCharCode(view.getUint8(valueOffset));
      } else if (tag === 2) { // GPSLatitude
        latValue = readRationalArray(view, getValPtr(), count, littleEndian);
      } else if (tag === 3) { // GPSLongitudeRef
        lngRef = String.fromCharCode(view.getUint8(valueOffset));
      } else if (tag === 4) { // GPSLongitude
        lngValue = readRationalArray(view, getValPtr(), count, littleEndian);
      } else if (tag === 29) { // GPSDateStamp
        dateStamp = readNullTerminatedString(view, getValPtr(), count);
      } else if (tag === 7) { // GPSTimeStamp
        timeStamp = readTimeStamp(view, getValPtr(), count, littleEndian);
      }

      gpsEntryOffset += 12;
    }

    if (!latValue || !lngValue || latValue.length < 3 || lngValue.length < 3) {
      return null;
    }

    let lat = latValue[0] + latValue[1] / 60 + latValue[2] / 3600;
    if (latRef === "S") lat = -lat;

    let lng = lngValue[0] + lngValue[1] / 60 + lngValue[2] / 3600;
    if (lngRef === "W") lng = -lng;

    let capturedAt: string | undefined;
    if (dateStamp) {
      // DateStamp format typically "YYYY:MM:DD"
      const dateParts = dateStamp.split(":");
      if (dateParts.length === 3) {
        const formattedDate = `${dateParts[0]}-${dateParts[1]}-${dateParts[2]}`;
        if (timeStamp) {
          capturedAt = `${formattedDate}T${timeStamp}Z`;
        } else {
          capturedAt = `${formattedDate}T00:00:00Z`;
        }
      }
    }

    return { lat, lng, capturedAt };
  } catch (err) {
    console.warn("Failed to parse EXIF:", err);
    return null;
  }
}

function readRationalArray(view: DataView, offset: number, count: number, littleEndian: boolean): number[] {
  const result: number[] = [];
  let ptr = offset;
  for (let i = 0; i < count; i++) {
    if (ptr + 8 > view.byteLength) break;
    const num = view.getUint32(ptr, littleEndian);
    const den = view.getUint32(ptr + 4, littleEndian);
    result.push(den === 0 ? 0 : num / den);
    ptr += 8;
  }
  return result;
}

function readNullTerminatedString(view: DataView, offset: number, count: number): string {
  let str = "";
  for (let i = 0; i < count; i++) {
    if (offset + i >= view.byteLength) break;
    const charCode = view.getUint8(offset + i);
    if (charCode === 0) break;
    str += String.fromCharCode(charCode);
  }
  return str.trim();
}

function readTimeStamp(view: DataView, offset: number, count: number, littleEndian: boolean): string | null {
  const hms = readRationalArray(view, offset, count, littleEndian);
  if (hms.length < 3) return null;
  const pad = (num: number) => Math.floor(num).toString().padStart(2, "0");
  return `${pad(hms[0])}:${pad(hms[1])}:${pad(hms[2])}`;
}
