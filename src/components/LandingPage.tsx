/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import {
  Sparkles, ShieldCheck, MapPin, Award, Users, AlertTriangle, ArrowRight, CheckCircle,
  HelpCircle, Landmark, Map, Gift, ShieldAlert, BarChart3, ChevronRight, BookOpen
} from "lucide-react";
import { Issue, PublicUser } from "../types";

interface LandingPageProps {
  currentUser: PublicUser | null;
  issues: Issue[];
  onNavigate: (tabId: any) => void;
  onSelectIssue?: (id: string) => void;
}

export default function LandingPage({ currentUser, issues, onNavigate, onSelectIssue }: LandingPageProps) {
  const activeIssues = issues.filter(issue => issue.status !== "resolved");
  const urgentIssues = issues.filter(issue => issue.status !== "resolved" && (issue.severity === "critical" || issue.severity === "high"));
  const verifiedIssues = issues.filter(issue => issue.verifications >= 3);
  const resolvedIssues = issues.filter(issue => issue.status === "resolved");
  const resolvedRate = issues.length > 0 ? Math.round((resolvedIssues.length / issues.length) * 100) : 0;

  // Get the 3 most recent issues
  const recentIssues = [...issues]
    .sort((a, b) => new Date(b.createdAt || "").getTime() - new Date(a.createdAt || "").getTime())
    .slice(0, 3);

  const handleIssueClick = (id: string) => {
    if (onSelectIssue) {
      onSelectIssue(id);
    }
    // Navigate to the appropriate map view
    onNavigate(currentUser ? "citizen" : "public-map");
  };

  return (
    <div id="landing-page-container" className="space-y-12 leading-relaxed animate-fade-in">
      {/* Hero Section */}
      <section className="bg-slate-950 text-white rounded-3xl border border-slate-800 shadow-2xl overflow-hidden relative civic-surface civic-shine">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(20,184,166,0.15),transparent)] pointer-events-none" />
        <div className="absolute -left-16 -top-16 w-64 h-64 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="grid grid-cols-1 xl:grid-cols-[1.3fr_0.7fr] gap-0">
          {/* Main Hero copy */}
          <div className="p-8 md:p-12 border-b xl:border-b-0 xl:border-r border-slate-800 flex flex-col justify-between space-y-8">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-teal-500/15 px-3 py-1 text-[11px] font-extrabold uppercase tracking-widest text-teal-200 border border-teal-400/20">
                  <Sparkles className="h-3.5 w-3.5" /> Google AI Studio Built
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/10 px-3 py-1 text-[11px] font-extrabold uppercase tracking-widest text-emerald-200 border border-emerald-400/20">
                  <ShieldCheck className="h-3.5 w-3.5" /> Civic Trust Protocol
                </span>
              </div>
              
              <h1 className="font-display text-3xl md:text-5xl font-black tracking-tight leading-none text-white max-w-4xl">
                Nivaran Civic Repair Network.
              </h1>
              <p className="text-slate-300 text-sm md:text-base max-w-2xl font-normal leading-relaxed">
                Bypassing municipal inertia with real-time geocoded evidence, citizen upvote consensus, and automated dispatch. Built to bring immediate repair and accountability back to the neighborhood level.
              </p>
            </div>

            {/* Live Metrics row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-slate-800/60">
              {[
                { label: "Active Reports", value: activeIssues.length, icon: AlertTriangle, tone: "text-rose-400" },
                { label: "High / Critical", value: urgentIssues.length, icon: ShieldAlert, tone: "text-amber-400" },
                { label: "Consensus Verified", value: verifiedIssues.length, icon: Users, tone: "text-sky-400" },
                { label: "Resolved Rate", value: `${resolvedRate}%`, icon: CheckCircle, tone: "text-emerald-400" }
              ].map((m, idx) => {
                const Icon = m.icon;
                return (
                  <div key={idx} className="bg-white/5 border border-white/10 rounded-2xl p-4 transition hover:bg-white/10">
                    <div className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                      <Icon className={`h-4 w-4 shrink-0 ${m.tone}`} />
                      <span>{m.label}</span>
                    </div>
                    <div className="mt-1 font-mono text-2xl font-black text-white">{m.value}</div>
                  </div>
                );
              })}
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              {currentUser ? (
                <>
                  <button
                    onClick={() => onNavigate(currentUser.role === "authority" ? "authority" : "citizen")}
                    className="h-12 px-6 bg-teal-800 hover:bg-teal-700 text-white rounded-xl text-xs font-extrabold tracking-wider uppercase transition flex items-center justify-center gap-2 shadow-lg shadow-teal-900/35 cursor-pointer"
                  >
                    <Map className="h-4 w-4" />
                    Go to {currentUser.role === "authority" ? "Authority Console" : "Hazard Reporter Map"}
                    <ArrowRight className="h-4.5 w-4.5" />
                  </button>
                  <button
                    onClick={() => onNavigate("community")}
                    className="h-12 px-6 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 rounded-xl text-xs font-extrabold tracking-wider uppercase transition flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Users className="h-4 w-4 text-teal-400" />
                    Consensus Vote Queue
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => onNavigate("auth")}
                    className="h-12 px-6 bg-teal-850 hover:bg-teal-750 text-white rounded-xl text-xs font-extrabold tracking-wider uppercase transition flex items-center justify-center gap-2 shadow-lg shadow-teal-900/40 cursor-pointer"
                  >
                    Join Civic Network
                    <ArrowRight className="h-4.5 w-4.5" />
                  </button>
                  <button
                    onClick={() => onNavigate("public-map")}
                    className="h-12 px-6 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 rounded-xl text-xs font-extrabold tracking-wider uppercase transition flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Map className="h-4 w-4 text-emerald-400" />
                    Explore Live Public Map
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Quick Info Sidebar */}
          <div className="p-8 md:p-10 bg-white/[0.03] flex flex-col justify-center space-y-6">
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-teal-450 border-b border-slate-800/80 pb-3 flex items-center gap-1.5">
              <Landmark className="h-4.5 w-4.5 text-teal-400" />
              Neighborhood Core Systems
            </h3>
            
            <div className="space-y-5">
              {[
                { icon: MapPin, title: "Precision Geocoding", desc: "Pinpoint safety hazards accurately with instant reverse-lookup, ward tagging, and live public tracking." },
                { icon: Users, title: "Consensus Verification", desc: "Every unique upvote brings issues closer to the 3-resident consensus protocol, avoiding false reporting." },
                { icon: Sparkles, title: "Gemini Route Optimization", desc: "Computes emergency and daily routing options, explicitly bypassing high-severity safety clusters." },
                { icon: Gift, title: "Local Sponsor Rewards", desc: "Redeem hard-earned active reporter Karma points for sponsor-funded local transit credits and merchandise." }
              ].map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div key={idx} className="flex gap-4 items-start">
                    <div className="h-8 w-8 rounded-lg bg-teal-500/15 border border-teal-300/20 text-teal-200 flex items-center justify-center shrink-0">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-extrabold text-white">{item.title}</p>
                      <p className="text-[11px] text-slate-400 leading-normal mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Realtime Civic Activity Feed */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
          <div>
            <h2 className="font-display font-black text-slate-900 text-lg tracking-tight flex items-center gap-2">
              <Landmark className="h-5 w-5 text-teal-850" />
              Live Ward Activity Feed
            </h2>
            <p className="text-slate-500 text-xs">Real-time dynamic hazard registry and verification statistics from Nivaran network nodes.</p>
          </div>
          <button
            onClick={() => onNavigate(currentUser ? "citizen" : "public-map")}
            className="text-xs font-extrabold text-teal-800 hover:text-teal-750 flex items-center gap-1 transition"
          >
            See all reported cases <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {recentIssues.length > 0 ? (
            recentIssues.map((issue) => {
              const statusColors = {
                reported: "bg-amber-50 text-amber-800 border-amber-200",
                verified: "bg-blue-50 text-blue-800 border-blue-200",
                dispatched: "bg-indigo-50 text-indigo-800 border-indigo-200",
                resolved: "bg-emerald-50 text-emerald-800 border-emerald-200"
              };

              const statusTag = issue.status || "reported";

              return (
                <div
                  key={issue.id}
                  onClick={() => handleIssueClick(issue.id)}
                  className="bg-white border border-[#E1E5E1] rounded-2xl p-5 hover:border-teal-700/40 cursor-pointer shadow-sm transition-all flex flex-col justify-between group"
                >
                  <div className="space-y-3">
                    <div className="flex justify-between items-start gap-2">
                      <span className="text-[10px] font-extrabold uppercase font-mono tracking-wider text-slate-450 bg-[#FAF9F5] px-2 py-0.5 rounded border border-[#E1E5E1]">
                        {issue.category.replace("_", " ")}
                      </span>
                      <span className={`text-[9px] font-extrabold uppercase tracking-wide px-2 py-0.5 rounded-full border ${statusColors[statusTag] || statusColors.reported}`}>
                        {statusTag}
                      </span>
                    </div>

                    <h3 className="font-bold text-slate-850 group-hover:text-teal-800 transition text-sm line-clamp-1">{issue.title}</h3>
                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed font-semibold">{issue.description}</p>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-450 font-bold">
                    <div className="flex items-center gap-1 min-w-0">
                      <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{issue.location.address}</span>
                    </div>
                    <span className="shrink-0 font-mono text-slate-700 bg-slate-50 px-2 py-0.5 rounded border border-slate-100/60 ml-2">
                      {issue.verifications || 0} upvotes
                    </span>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="col-span-1 md:col-span-3 p-12 text-center bg-white border border-[#E1E5E1] rounded-2xl">
              <Map className="h-8 w-8 mx-auto text-slate-300 mb-2 animate-pulse" />
              <p className="text-xs text-slate-400 font-extrabold uppercase tracking-wider">No active hazard registry found.</p>
              <p className="text-xs text-slate-500 mt-1">Be the first to file a hazard report in your local ward!</p>
            </div>
          )}
        </div>
      </section>

      {/* Dynamic Visual Flow System */}
      <section className="bg-white border border-[#E1E5E1] p-6 md:p-8 rounded-3xl shadow-sm space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-[10px] font-black uppercase tracking-wider text-teal-850 bg-teal-50 border border-teal-150 px-2.5 py-0.5 rounded-md">Consensus Protocol Flow</span>
          <h2 className="font-display font-black text-slate-900 text-xl tracking-tight">The Decentralized Civic Action Loop</h2>
          <p className="text-xs text-slate-500">Every submission undergoes our rigorous, community-validated consensus pipeline before dispatching municipal crews.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 pt-4 relative">
          {[
            { step: "01", title: "Evidence Intake", desc: "Citizen registers an issue with GPS, a detailed description, and severity analysis backed by server-side Gemini tags.", badge: "Step 1" },
            { step: "02", title: "Consensus Building", desc: "The issue is broadcasted to Ward community members on the consensus queue. Needs 3 distinct citizen upvotes to lock authenticity.", badge: "Step 2" },
            { step: "03", title: "Smart Dispatch", desc: "Verified hazard enters the official authority backlog. Gemini proposes routes and dispatch order according to risk severity.", badge: "Step 3" },
            { step: "04", title: "Resolution & Karma", desc: "Municipal team completes repair and marks case as resolved. System allocates Karma points to reporter and voters to claim prizes.", badge: "Step 4" }
          ].map((flow, index) => (
            <div key={index} className="space-y-3 relative p-4 bg-[#FAF9F5] rounded-2xl border border-[#E1E5E1]/60">
              <div className="flex justify-between items-center">
                <span className="font-mono text-2xl font-black text-teal-800">{flow.step}</span>
                <span className="text-[9px] font-extrabold uppercase tracking-widest text-slate-450 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded font-mono">{flow.badge}</span>
              </div>
              <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wide">{flow.title}</h3>
              <p className="text-[11px] text-slate-500 font-semibold leading-relaxed">{flow.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Lower CTA */}
      {!currentUser && (
        <section className="p-8 md:p-10 bg-teal-800 text-white rounded-3xl border border-teal-900 shadow-xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(20,184,166,0.15),transparent)] pointer-events-none" />
          <div className="space-y-2 text-center md:text-left">
            <h2 className="font-display font-black text-xl md:text-2xl tracking-tight text-white">Make your voice matter in Ward 14.</h2>
            <p className="text-teal-100 text-xs md:text-sm max-w-xl font-medium">Create a free Nivaran citizen account, file hazard reports, earn Karma, and coordinate repairs with neighbors.</p>
          </div>
          <button
            onClick={() => onNavigate("auth")}
            className="h-12 px-8 bg-white text-teal-900 hover:bg-[#FAF9F5] transition font-extrabold tracking-wider uppercase text-xs rounded-xl shadow-lg cursor-pointer shrink-0"
          >
            Join Civic Network
          </button>
        </section>
      )}
    </div>
  );
}
