/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState, useEffect } from "react";
import { Camera, Upload, AlertCircle, Sparkles, MapPin, Loader2, Check, Video, ShieldCheck, Flame } from "lucide-react";
import { motion } from "motion/react";
import { Issue, MapLocation, PublicUser, IssueType, Severity } from "../types";
import { extractGpsFromJpeg } from "../utils/exifGps";

interface ReportWizardProps {
  token: string;
  currentUser: PublicUser;
  selectedMapLocation: MapLocation | null;
  onLocationChange: (loc: MapLocation | null) => void;
  onSuccess: (issue: Issue) => void;
}

export default function ReportWizard({ token, currentUser, selectedMapLocation, onLocationChange, onSuccess }: ReportWizardProps) {
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<IssueType>("pothole");
  const [image, setImage] = useState<string | null>(null); // base64 URL
  const [mediaKind, setMediaKind] = useState<"image" | "video">("image");
  const [mimeType, setMimeType] = useState<string>("");
  const [imageSource, setImageSource] = useState<"file_upload" | "camera_capture">("file_upload");
  const [locationSource, setLocationSource] = useState<"image_exif" | "browser_gps" | "map_click" | "camera_capture">("map_click");
  const [imageGps, setImageGps] = useState<MapLocation | null>(null);

  // Gemini Pre-analysis State
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<any | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Camera Capture state
  const [showCamera, setShowCamera] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Sync selected map location with location source
  useEffect(() => {
    if (selectedMapLocation) {
      if (locationSource !== "image_exif" && locationSource !== "browser_gps") {
        setLocationSource("map_click");
      }
    }
  }, [selectedMapLocation]);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Read file & extract EXIF GPS if JPEG
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setAiAnalysis(null);
    setMimeType(file.type);
    const kind = file.type.startsWith("video/") ? "video" : "image";
    setMediaKind(kind);
    setImageSource("file_upload");

    const reader = new FileReader();
    reader.onloadend = () => {
      setImage(reader.result as string);
    };
    reader.readAsDataURL(file);

    if (kind === "image" && (file.type === "image/jpeg" || file.type === "image/jpg")) {
      const gpsReader = new FileReader();
      gpsReader.onload = (event) => {
        if (event.target?.result instanceof ArrayBuffer) {
          const gps = extractGpsFromJpeg(event.target.result);
          if (gps) {
            const mapped: MapLocation = {
              lat: gps.lat,
              lng: gps.lng,
              address: `GPS Metadata: (${gps.lat.toFixed(5)}, ${gps.lng.toFixed(5)})`,
              ward: "EXIF geotagged area"
            };
            setImageGps(mapped);
            onLocationChange(mapped);
            setLocationSource("image_exif");
          } else {
            setImageGps(null);
            // Fallback to browser or map click
            setLocationSource("map_click");
          }
        }
      };
      gpsReader.readAsArrayBuffer(file);
    } else {
      setImageGps(null);
    }
  };

  // Start Camera
  const startCamera = async () => {
    setError(null);
    try {
      setShowCamera(true);
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      setError("Unable to access camera. Please upload an image instead.");
      setShowCamera(false);
    }
  };

  // Stop Camera
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setShowCamera(false);
  };

  // Capture Photo
  const capturePhoto = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement("canvas");
    canvas.width = videoRef.current.videoWidth || 640;
    canvas.height = videoRef.current.videoHeight || 480;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/jpeg");
      setImage(dataUrl);
      setMediaKind("image");
      setMimeType("image/jpeg");
      setImageSource("camera_capture");
      setLocationSource("camera_capture");
      setImageGps(null);
      stopCamera();

      // Attempt to get browser GPS for high accuracy on camera capture
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const loc: MapLocation = {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            address: `Captured site coordinates (${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)})`,
            ward: "Camera GPS verified"
          };
          onLocationChange(loc);
        },
        () => {
          // Fallback to whatever is selected
        }
      );
    }
  };

  // Browser Geolocation
  const getBrowserLocation = () => {
    setError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const loc: MapLocation = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          address: `Your browser coordinates (${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)})`,
          ward: "Live browser verified"
        };
        onLocationChange(loc);
        setLocationSource("browser_gps");
      },
      (err) => {
        setError("Browser GPS permission denied. Please click on the map to pin location.");
      }
    );
  };

  // Analyze Evidence with Gemini
  const handleAnalyzeEvidence = async () => {
    if (!image) {
      setError("Please capture or upload evidence first.");
      return;
    }
    setError(null);
    setIsAnalyzing(true);

    try {
      const response = await fetch("/api/issues/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          image,
          mediaKind,
          mediaMimeType: mimeType,
          description,
          location: selectedMapLocation
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to analyze evidence.");
      }

      setAiAnalysis(data);
      if (data.category) {
        setCategory(data.category);
      }
    } catch (err: any) {
      setError(`AI pre-analysis unavailable: ${err.message}`);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Submit Report
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!image) {
      setError("Please capture or upload evidence to submit a report.");
      return;
    }

    if (!selectedMapLocation) {
      setError("Please select a location using EXIF GPS, browser location, or by clicking on the map.");
      return;
    }

    setIsSubmitting(true);

    const payload = {
      title: aiAnalysis?.title || `${category.replace("_", " ")} report at ${selectedMapLocation.address}`,
      category,
      description,
      image,
      mediaKind,
      mediaMimeType: mimeType,
      location: selectedMapLocation,
      imageSource,
      locationSource,
      // Pass AI parameters to speed up server if available
      ...(aiAnalysis || {})
    };

    try {
      const response = await fetch("/api/issues", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to file report.");
      }

      // Success! Reset form and call callback
      setDescription("");
      setImage(null);
      setAiAnalysis(null);
      setImageGps(null);
      onLocationChange(null);
      onSuccess(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div id="report-wizard-container" className="bg-white rounded-2xl border border-[#E1E5E1] p-6 shadow-sm flex flex-col gap-5 leading-relaxed">
      <div>
        <h2 className="font-display font-black text-slate-900 text-lg tracking-tight">Report Civic Hazard</h2>
        <p className="text-slate-500 text-xs mt-1">Submit visual evidence. Geotag verification runs automatically.</p>
      </div>

      {error && (
        <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-medium flex gap-2.5">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Media Upload / Capture */}
      <div className="space-y-3">
        <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-500">Hazard Evidence</label>
        
        {image ? (
          <div className="relative rounded-xl overflow-hidden border border-[#E1E5E1] bg-slate-950 aspect-video flex items-center justify-center">
            {mediaKind === "video" ? (
              <video src={image} controls className="w-full h-full max-h-[220px]" />
            ) : (
              <img src={image} alt="Report evidence" className="object-contain w-full h-full max-h-[220px]" referrerPolicy="no-referrer" />
            )}
            <button
              type="button"
              onClick={() => { setImage(null); setAiAnalysis(null); setImageGps(null); }}
              className="absolute top-2.5 right-2.5 h-7 px-2.5 bg-black/70 hover:bg-black text-white text-[10px] font-bold rounded-lg backdrop-blur-sm transition-all cursor-pointer"
            >
              Change
            </button>
            <div className="absolute bottom-2.5 left-2.5 px-2 py-1 bg-black/60 rounded-md text-[10px] font-bold text-white tracking-wide uppercase flex items-center gap-1 backdrop-blur-sm">
              {mediaKind === "video" ? <Video className="h-3 w-3 text-emerald-400" /> : <Camera className="h-3 w-3 text-emerald-400" />}
              {imageSource === "camera_capture" ? "Captured" : "Uploaded"}
            </div>
          </div>
        ) : showCamera ? (
          <div className="relative rounded-xl overflow-hidden bg-black aspect-video flex flex-col items-center justify-center border border-slate-800">
            <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
            <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-3">
              <button
                type="button"
                onClick={capturePhoto}
                className="h-10 px-5 bg-teal-800 hover:bg-teal-700 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shadow-lg"
              >
                <Camera className="h-4 w-4" /> Snapshot
              </button>
              <button
                type="button"
                onClick={stopCamera}
                className="h-10 px-4 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={startCamera}
              className="border-2 border-dashed border-[#E1E5E1] hover:border-teal-700/50 hover:bg-teal-50/5 rounded-2xl p-5 flex flex-col items-center justify-center text-center gap-2 transition-all cursor-pointer"
            >
              <Camera className="h-6 w-6 text-slate-400" />
              <span className="text-xs font-extrabold text-slate-800">Use Live Camera</span>
              <span className="text-[10px] text-slate-500">Take instant photo evidence</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-[#E1E5E1] hover:border-teal-700/50 hover:bg-teal-50/5 rounded-2xl p-5 flex flex-col items-center justify-center text-center gap-2 transition-all cursor-pointer"
            >
              <Upload className="h-6 w-6 text-slate-400" />
              <span className="text-xs font-extrabold text-slate-800">Upload Photo/Video</span>
              <span className="text-[10px] text-slate-500">Supports JPG EXIF & short video</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,video/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>
        )}
      </div>

      {/* Geotag Verification */}
      <div className="space-y-2">
        <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-500">Location Verification</label>
        
        <div className="flex flex-col gap-2 p-3 bg-[#FAF9F5] border border-[#E1E5E1] rounded-xl text-xs font-medium">
          <div className="flex justify-between items-center">
            <span className="text-slate-500 font-semibold">Verification Method:</span>
            <span className="font-extrabold text-slate-800 uppercase tracking-wider text-[10px]">
              {locationSource === "image_exif" ? "JPG EXIF GPS (Highest Trust)" :
               locationSource === "browser_gps" ? "Browser GPS (Trusted)" :
               locationSource === "camera_capture" ? "Live Camera Location" : "Map Selector pin"}
            </span>
          </div>

          <div className="border-t border-slate-200/60 my-1"></div>

          {selectedMapLocation ? (
            <div className="flex gap-2 items-start text-slate-850">
              <MapPin className="h-4 w-4 text-teal-700 mt-0.5 shrink-0" />
              <div>
                <p className="font-extrabold">{selectedMapLocation.address}</p>
                <p className="text-[10px] text-slate-500 mt-0.5">Coordinates: {selectedMapLocation.lat.toFixed(5)}, {selectedMapLocation.lng.toFixed(5)}</p>
              </div>
            </div>
          ) : (
            <p className="text-slate-500 text-[11px]">No coordinates selected. Confirm with buttons below or click the Map.</p>
          )}

          <div className="grid grid-cols-2 gap-2 mt-2">
            <button
              type="button"
              onClick={getBrowserLocation}
              className="h-8 rounded-lg bg-white border border-[#E1E5E1] hover:bg-slate-100 text-slate-700 font-bold text-[11px] transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
            >
              <MapPin className="h-3.5 w-3.5 text-teal-700" /> Use My GPS
            </button>
            <span className="text-center text-[10px] text-slate-400 self-center leading-tight">Or tap the map in the right panel</span>
          </div>
        </div>
      </div>

      {/* AI Pre-Analysis */}
      {image && (
        <div className="space-y-2">
          {aiAnalysis ? (
            <div className="p-4 bg-teal-50/20 border border-teal-100 rounded-xl space-y-3">
              <div className="flex items-center gap-1.5 text-teal-900 font-extrabold text-xs">
                <Sparkles className="h-4 w-4 text-teal-700" />
                Gemini Operational Analysis
              </div>
              <div className="grid grid-cols-2 gap-3 text-[11px] leading-normal text-slate-650">
                <div>
                  <strong className="block text-slate-500">Inferred Title</strong>
                  <span className="text-slate-900 font-bold">{aiAnalysis.title}</span>
                </div>
                <div>
                  <strong className="block text-slate-500">AI Category</strong>
                  <span className="text-slate-900 font-bold uppercase">{aiAnalysis.category}</span>
                </div>
                <div>
                  <strong className="block text-slate-500">Urgency Rating</strong>
                  <span className="text-slate-900 font-bold uppercase flex items-center gap-1">
                    <Flame className="h-3.5 w-3.5 text-orange-600" />
                    {aiAnalysis.severity} ({aiAnalysis.urgencyScore}/100)
                  </span>
                </div>
                <div>
                  <strong className="block text-slate-500">SLA Duration</strong>
                  <span className="text-slate-900 font-bold">{aiAnalysis.slaHours} hours</span>
                </div>
                <div className="col-span-2">
                  <strong className="block text-slate-500">Safety Message</strong>
                  <span className="text-slate-800">{aiAnalysis.residentSafetyMessage || "Be careful around the hazard."}</span>
                </div>
              </div>
            </div>
          ) : (
            <button
              type="button"
              disabled={isAnalyzing}
              onClick={handleAnalyzeEvidence}
              className="w-full h-10 bg-amber-500/10 hover:bg-amber-500/15 border border-amber-500/20 text-amber-900 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-amber-700" />
                  Gemini analyzing evidence...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 text-amber-700" />
                  Run Gemini Hazard Analysis
                </>
              )}
            </button>
          )}
        </div>
      )}

      {/* Text Description */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-1.5">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as IssueType)}
            className="w-full h-11 px-3.5 bg-white border border-[#E1E5E1] rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700 text-slate-900"
          >
            <option value="pothole">Pothole</option>
            <option value="water_leak">Water Leak</option>
            <option value="garbage">Garbage Pile</option>
            <option value="streetlight">Streetlight Failure</option>
            <option value="drainage">Drainage issue</option>
            <option value="road_damage">Road Damage</option>
            <option value="other">Other infrastructure concern</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-1.5">Description & details</label>
          <textarea
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the issue, hazards, or specific municipal support needed..."
            rows={3}
            className="w-full p-3.5 bg-white border border-[#E1E5E1] rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700 placeholder-slate-450 text-slate-900"
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting || isAnalyzing}
          className="w-full h-11 bg-teal-800 hover:bg-teal-700 text-white rounded-xl text-xs font-extrabold tracking-wide uppercase transition-all shadow-md shadow-teal-950/10 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
        >
          {isSubmitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <>
              File Civic Report (+20 Karma)
            </>
          )}
        </button>
      </form>
    </div>
  );
}
