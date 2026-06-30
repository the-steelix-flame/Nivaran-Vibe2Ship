/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Flame, Loader, LocateFixed, MapPin, Navigation, Route, Sparkles } from "lucide-react";
import { Issue, MapLocation, PublicUser } from "../types";

interface PublicMapProps {
  token?: string | null;
  currentUser?: PublicUser | null;
  issues: Issue[];
  selectedIssueId: string | null;
  onSelectIssue: (id: string) => void;
  onMapClickPosition?: (location: MapLocation) => void;
}

const DEFAULT_CENTER: [number, number] = [20.5937, 78.9629];

function markerColor(issue: Issue) {
  if (issue.severity === "critical") return "#e11d48";
  if (issue.severity === "high") return "#d97706";
  if (issue.status === "resolved") return "#059669";
  return "#0f766e";
}

export default function PublicMap({ token, issues, selectedIssueId, onSelectIssue, onMapClickPosition }: PublicMapProps) {
  const mapNodeRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerLayerRef = useRef<L.LayerGroup | null>(null);
  const routeLayerRef = useRef<L.GeoJSON | null>(null);
  const pickedMarkerRef = useRef<L.Marker | null>(null);
  const [statusText, setStatusText] = useState("Click the map to choose a report location.");
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [routeAdvice, setRouteAdvice] = useState<any | null>(null);
  const [isRouting, setIsRouting] = useState(false);
  const [userLocation, setUserLocation] = useState<MapLocation | null>(null);

  useEffect(() => {
    if (!mapNodeRef.current || mapRef.current) return;
    let isMounted = true;
    const map = L.map(mapNodeRef.current, { zoomControl: true }).setView(DEFAULT_CENTER, 5);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(map);
    markerLayerRef.current = L.layerGroup().addTo(map);
    map.on("click", async (event: L.LeafletMouseEvent) => {
      const lat = event.latlng.lat;
      const lng = event.latlng.lng;
      let address = `Pinned location (${lat.toFixed(5)}, ${lng.toFixed(5)})`;
      setStatusText("Reverse geocoding selected point...");
      try {
        const response = await fetch(`/api/reverse-geocode?lat=${lat}&lng=${lng}`);
        if (isMounted && response.ok) {
          const contentType = response.headers.get("content-type");
          if (contentType && contentType.includes("application/json")) {
            const data = await response.json();
            address = data.address || address;
          }
        }
      } catch (err) {
        console.warn("Reverse geocode request failed:", err);
      }
      if (!isMounted || !mapRef.current) return;
      const location = { lat, lng, address, ward: "Map-selected area" };
      if (onMapClickPosition) {
        onMapClickPosition(location);
        setStatusText(`Report location selected: ${address}`);
      } else {
        setStatusText(`Selected: ${address}. Please sign in to file a report at this location.`);
      }
      if (pickedMarkerRef.current) {
        try {
          pickedMarkerRef.current.remove();
        } catch {}
      }
      try {
        pickedMarkerRef.current = L.marker([lat, lng]).addTo(mapRef.current).bindPopup("New report location").openPopup();
      } catch (err) {
        console.warn("Could not render selected location marker:", err);
      }
    });
    mapRef.current = map;

    navigator.geolocation.getCurrentPosition((pos) => {
      if (!isMounted || !mapRef.current) return;
      const next = {
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
        address: `Your current location (${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)})`
      };
      setUserLocation(next);
      try {
        mapRef.current.setView([next.lat, next.lng], 14);
        L.circleMarker([next.lat, next.lng], {
          radius: 7,
          color: "#0f766e",
          fillColor: "#14b8a6",
          fillOpacity: 0.9
        }).addTo(mapRef.current).bindPopup("You are here");
      } catch (err) {
        console.warn("Could not render user location marker:", err);
      }
    }, () => {});

    return () => {
      isMounted = false;
      try {
        map.remove();
      } catch (err) {
        console.warn("Error destroying leaflet map instance:", err);
      }
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!markerLayerRef.current) return;
    markerLayerRef.current.clearLayers();
    issues.forEach(issue => {
      const evidenceCount = issue.evidenceGallery?.length || (issue.image ? 1 : 0);
      const marker = L.circleMarker([issue.location.lat, issue.location.lng], {
        radius: selectedIssueId === issue.id ? 11 : 8,
        color: "#111827",
        weight: selectedIssueId === issue.id ? 3 : 1,
        fillColor: markerColor(issue),
        fillOpacity: 0.9
      });
      marker.bindPopup(`
        <strong>${issue.title}</strong><br/>
        ${issue.location.address}<br/>
        ${issue.severity.toUpperCase()} - ${issue.status.replace("_", " ")}<br/>
        ${evidenceCount} geotagged media item${evidenceCount === 1 ? "" : "s"} in this cluster
      `);
      marker.on("click", () => onSelectIssue(issue.id));
      marker.addTo(markerLayerRef.current!);
    });
  }, [issues, selectedIssueId, onSelectIssue]);

  useEffect(() => {
    const issue = issues.find(item => item.id === selectedIssueId);
    if (issue && mapRef.current) {
      mapRef.current.setView([issue.location.lat, issue.location.lng], Math.max(mapRef.current.getZoom(), 15));
    }
  }, [selectedIssueId, issues]);

  const locateMe = () => {
    setStatusText("Requesting browser location...");
    navigator.geolocation.getCurrentPosition((pos) => {
      const next = {
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
        address: `Your current location (${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)})`
      };
      setUserLocation(next);
      mapRef.current?.setView([next.lat, next.lng], 15);
      setStatusText("Location centered on map.");
    }, (error) => setStatusText(`Location error: ${error.message}`));
  };

  const geocodeFirst = async (query: string) => {
    const geoResponse = await fetch(`/api/geocode?q=${encodeURIComponent(query)}`);
    if (!geoResponse.ok) {
      const errText = await geoResponse.text();
      let errMsg = `Could not find "${query}" (Geocoding error)`;
      try {
        const errJson = JSON.parse(errText);
        errMsg = errJson.message || errJson.error || errMsg;
      } catch {}
      throw new Error(errMsg);
    }
    const contentType = geoResponse.headers.get("content-type");
    if (!contentType || !contentType.includes("application/json")) {
      throw new Error(`Geocoding response for "${query}" is invalid.`);
    }
    const matches = await geoResponse.json();
    if (!matches || !matches.length) throw new Error(`Could not find "${query}".`);
    return matches[0] as MapLocation;
  };

  const buildRoute = async () => {
    if (!destination.trim()) return;
    setIsRouting(true);
    setRouteAdvice(null);
    try {
      let start = userLocation;
      if (origin.trim()) {
        start = await geocodeFirst(origin);
      }
      if (!start && mapRef.current) {
        const center = mapRef.current.getCenter();
        start = {
          lat: center.lat,
          lng: center.lng,
          address: `Map center (${center.lat.toFixed(5)}, ${center.lng.toFixed(5)})`
        };
      }
      if (!start) throw new Error("Choose a starting point, click Locate me, or move the map.");

      const end = await geocodeFirst(destination);

      const routeResponse = await fetch(`/api/route?startLat=${start.lat}&startLng=${start.lng}&endLat=${end.lat}&endLng=${end.lng}`);
      if (!routeResponse.ok) {
        const errText = await routeResponse.text();
        let errMsg = "Route service failed";
        try {
          const errJson = JSON.parse(errText);
          errMsg = errJson.message || errJson.error || errMsg;
        } catch {}
        throw new Error(errMsg);
      }
      const routeContentType = routeResponse.headers.get("content-type");
      if (!routeContentType || !routeContentType.includes("application/json")) {
        throw new Error("Routing service returned invalid format.");
      }
      const route = await routeResponse.json();

      if (routeLayerRef.current) routeLayerRef.current.remove();
      routeLayerRef.current = L.geoJSON(route.geometry, {
        style: { color: "#0f766e", weight: 5, opacity: 0.85 }
      }).addTo(mapRef.current!);
      mapRef.current?.fitBounds(routeLayerRef.current.getBounds(), { padding: [40, 40] });

      const summary = {
        distanceKm: Math.round(route.distanceMeters / 100) / 10,
        durationMin: Math.round(route.durationSeconds / 60)
      };
      setStatusText(`Route ready: ${summary.distanceKm} km, ${summary.durationMin} min. Asking Gemini for civic context...`);

      try {
        if (!token) {
          throw new Error("Please sign in to unlock Gemini AI Safer Route Advice!");
        }
        const aiResponse = await fetch("/api/ai/route-advice", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ start, destination: end, routeSummary: summary })
        });
        if (!aiResponse.ok) {
          const errText = await aiResponse.text();
          let errMsg = "Gemini route advice failed";
          try {
            const errJson = JSON.parse(errText);
            errMsg = errJson.message || errJson.error || errMsg;
          } catch {}
          throw new Error(errMsg);
        }
        const aiContentType = aiResponse.headers.get("content-type");
        if (!aiContentType || !aiContentType.includes("application/json")) {
          throw new Error("Gemini route advice returned invalid format.");
        }
        const ai = await aiResponse.json();
        setRouteAdvice(ai);
        setStatusText(`Route ready: ${summary.distanceKm} km, ${summary.durationMin} min with civic guidance.`);
      } catch (aiError: any) {
        setRouteAdvice({
          headline: "Route drawn",
          recommendation: aiError.message || "Gemini guidance will appear once GEMINI_API_KEY is added in AI Studio.",
          avoidAreas: issues.filter(i => i.status !== "resolved").slice(0, 3).map(i => `${i.title} near ${i.location.address}`),
          saferAlternative: "",
          confidence: 0,
          watchZones: []
        });
        setStatusText(`Route ready: ${summary.distanceKm} km, ${summary.durationMin} min. Gemini guidance needs the AI Studio key.`);
      }
    } catch (err: any) {
      setStatusText(err.message || "Route planning failed.");
    } finally {
      setIsRouting(false);
    }
  };

  return (
    <div id="interactive-map-container" className="bg-white rounded-2xl border border-slate-100 shadow-xl overflow-hidden flex flex-col h-full min-h-[650px]">
      <div className="bg-slate-900 px-6 py-4 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h3 className="font-display font-bold text-base flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            Civic Map
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5">OpenStreetMap, browser GPS, live markers, clickable report locations, and Gemini route advice</p>
        </div>
        <button onClick={locateMe} className="h-10 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-extrabold flex items-center gap-2">
          <LocateFixed className="h-4 w-4 text-teal-300" /> Locate me
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] flex-grow min-h-0">
        <div ref={mapNodeRef} className="min-h-[460px] xl:min-h-full z-0" />

        <aside className="border-t xl:border-t-0 xl:border-l border-slate-200 bg-slate-50 p-4 space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase text-slate-500">
              <Navigation className="h-4 w-4 text-teal-600" /> Gemini route assistant
            </div>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">Search any origin and destination. The route draws first; Gemini adds civic hazard guidance from active reports.</p>
            <div className="mt-3 space-y-2">
              <input
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                placeholder="From: current location or type a place"
                className="w-full h-10 rounded-xl border border-slate-200 px-3 text-xs focus:outline-none focus:border-teal-600"
              />
              <div className="flex gap-2">
              <input
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="To: where do you want to go?"
                className="min-w-0 flex-1 h-10 rounded-xl border border-slate-200 px-3 text-xs focus:outline-none focus:border-teal-600"
              />
              <button onClick={buildRoute} disabled={isRouting} className="h-10 w-10 rounded-xl bg-teal-700 hover:bg-teal-800 text-white flex items-center justify-center disabled:opacity-60">
                {isRouting ? <Loader className="h-4 w-4 animate-spin" /> : <Route className="h-4 w-4" />}
              </button>
              </div>
            </div>
          </div>

          {routeAdvice && (
            <div className="bg-teal-50 border border-teal-100 rounded-xl p-4 text-xs text-slate-700 space-y-3">
              <div className="flex items-center gap-2 font-extrabold text-teal-800 uppercase">
                <Sparkles className="h-4 w-4" /> {routeAdvice.headline}
              </div>
              <p className="leading-relaxed">{routeAdvice.recommendation}</p>
              {routeAdvice.avoidAreas?.length > 0 && (
                <div>
                  <p className="font-bold text-slate-800">Avoid / watch:</p>
                  <ul className="list-disc pl-4 mt-1 space-y-1">
                    {routeAdvice.avoidAreas.map((area: string, idx: number) => <li key={idx}>{area}</li>)}
                  </ul>
                </div>
              )}
              {routeAdvice.saferAlternative && (
                <p className="rounded-lg bg-white/70 border border-teal-100 p-2 leading-relaxed">
                  <strong>Safer alternative:</strong> {routeAdvice.saferAlternative}
                </p>
              )}
              {routeAdvice.watchZones?.length > 0 && (
                <div>
                  <p className="font-bold text-slate-800">Watch zones:</p>
                  <ul className="list-disc pl-4 mt-1 space-y-1">
                    {routeAdvice.watchZones.map((zone: string, idx: number) => <li key={idx}>{zone}</li>)}
                  </ul>
                </div>
              )}
              {typeof routeAdvice.confidence === "number" && routeAdvice.confidence > 0 && (
                <p className="text-[10px] font-mono text-teal-800">Agent confidence: {routeAdvice.confidence}/100</p>
              )}
            </div>
          )}

          <div className="bg-white border border-slate-200 rounded-xl p-4 text-xs">
            <div className="flex items-center gap-2 font-extrabold uppercase text-slate-500">
              <MapPin className="h-4 w-4 text-teal-600" /> Map status
            </div>
            <p className="text-slate-600 mt-2 leading-relaxed">{statusText}</p>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="bg-white border border-slate-200 rounded-xl p-3">
              <span className="text-[10px] text-slate-400 font-bold uppercase">Reports</span>
              <strong className="block text-slate-800 text-lg">{issues.length}</strong>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-3">
              <span className="text-[10px] text-slate-400 font-bold uppercase">Urgent</span>
              <strong className="block text-rose-600 text-lg">{issues.filter(i => i.severity === "critical" || i.severity === "high").length}</strong>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-3">
              <span className="text-[10px] text-slate-400 font-bold uppercase">Heat</span>
              <strong className="block text-amber-600 text-lg flex items-center justify-center gap-1"><Flame className="h-4 w-4" /> {issues.filter(i => i.status !== "resolved").length}</strong>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
