/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Building,
  CheckCircle,
  Cloud,
  Database,
  Gift,
  Globe,
  KeyRound,
  LogOut,
  Map,
  UserRound,
  Route,
  ShieldCheck,
  Sparkles,
  TimerReset,
  Users
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import { Issue, MapLocation, PublicUser } from "./types";
import AuthPanel from "./components/AuthPanel";
import ReportWizard from "./components/ReportWizard";
import PublicMap from "./components/PublicMap";
import IssueDetail from "./components/IssueDetail";
import AuthorityDashboard from "./components/AuthorityDashboard";
import ImpactDashboard from "./components/ImpactDashboard";
import RewardsPanel from "./components/RewardsPanel";
import CommunityPage from "./components/CommunityPage";
import ProfilePanel from "./components/ProfilePanel";
import LandingPage from "./components/LandingPage";

type TabId = "landing" | "citizen" | "community" | "authority" | "impact" | "rewards" | "profile" | "how-to-use" | "auth" | "public-map";

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>("landing");
  const [issues, setIssues] = useState<Issue[]>([]);
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null);
  const [user, setUser] = useState<PublicUser | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem("nivaran_token"));
  const [isLoading, setIsLoading] = useState(true);
  const [liveSyncAt, setLiveSyncAt] = useState<string | null>(null);
  const [isLiveSyncConnected, setIsLiveSyncConnected] = useState(false);
  const [mapPickedLocation, setMapPickedLocation] = useState<MapLocation | null>(null);

  const authHeaders = token ? { Authorization: `Bearer ${token}` } : {};

  const refreshUser = async () => {
    if (!token) return;
    const response = await fetch("/api/auth/me", { headers: authHeaders });
    if (!response.ok) throw new Error("Session expired.");
    const data = await response.json();
    setUser(data.user);
  };

  const fetchIssuesList = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/issues");
      setIssues(response.ok ? await response.json() : []);
    } catch (err) {
      console.warn("Issue list unavailable:", err);
      setIssues([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!token) {
      fetchIssuesList();
      return;
    }
    refreshUser()
      .then(fetchIssuesList)
      .catch(() => {
        localStorage.removeItem("nivaran_token");
        setToken(null);
        setUser(null);
        fetchIssuesList();
      });
  }, [token]);

  useEffect(() => {
    const stream = new EventSource("/api/issues/stream");
    stream.addEventListener("issues", (event) => {
      try {
        const data = JSON.parse((event as MessageEvent).data);
        setIssues(data.issues || []);
        setLiveSyncAt(data.updatedAt || new Date().toISOString());
        setIsLiveSyncConnected(true);
        setIsLoading(false);
      } catch (error) {
        console.warn("Live issue stream parse failed:", error);
      }
    });
    stream.onerror = () => {
      setIsLiveSyncConnected(false);
    };
    return () => {
      stream.close();
      setIsLiveSyncConnected(false);
    };
  }, []);

  const handleAuth = (nextToken: string, nextUser: PublicUser) => {
    localStorage.setItem("nivaran_token", nextToken);
    setToken(nextToken);
    setUser(nextUser);
    setActiveTab("landing");
  };

  const logout = () => {
    localStorage.removeItem("nivaran_token");
    setToken(null);
    setUser(null);
    setSelectedIssueId(null);
    setActiveTab("landing");
    fetchIssuesList();
  };

  const handleCreateIssueSuccess = async (newIssue: Issue) => {
    setIssues(prev => {
      const exists = prev.some(issue => issue.id === newIssue.id);
      return exists ? prev.map(issue => issue.id === newIssue.id ? newIssue : issue) : [newIssue, ...prev];
    });
    setSelectedIssueId(newIssue.id);
    await refreshUser().catch(() => undefined);
  };

  const handleUpdateIssue = async (updated: Issue) => {
    setIssues(prev => prev.map(issue => issue.id === updated.id ? updated : issue));
    await refreshUser().catch(() => undefined);
  };

  const selectedIssue = issues.find(i => i.id === selectedIssueId);
  const activeIssues = issues.filter(issue => issue.status !== "resolved");
  const urgentIssues = issues.filter(issue => issue.status !== "resolved" && (issue.severity === "critical" || issue.severity === "high"));
  const verifiedIssues = issues.filter(issue => issue.verifications >= 3);
  const resolvedRate = issues.length > 0 ? Math.round((issues.filter(issue => issue.status === "resolved").length / issues.length) * 100) : 0;

  const tabs = user
    ? [
        { id: "landing" as TabId, label: "Home", icon: Globe, show: true },
        { id: "citizen" as TabId, label: "Report Map", icon: Map, show: true },
        { id: "community" as TabId, label: "Community", icon: Users, show: true },
        { id: "authority" as TabId, label: "Authority", icon: Building, show: user.role === "authority" },
        { id: "impact" as TabId, label: "Impact", icon: BarChart3, show: true },
        { id: "rewards" as TabId, label: "Goodies", icon: Gift, show: user.role === "citizen" },
        { id: "profile" as TabId, label: "Profile", icon: UserRound, show: true },
        { id: "how-to-use" as TabId, label: "User Manual", icon: BookOpen, show: true }
      ].filter(tab => tab.show)
    : [
        { id: "landing" as TabId, label: "Home", icon: Globe, show: true },
        { id: "public-map" as TabId, label: "Public Map", icon: Map, show: true },
        { id: "impact" as TabId, label: "Impact Insights", icon: BarChart3, show: true },
        { id: "how-to-use" as TabId, label: "User Manual", icon: BookOpen, show: true }
      ];

  return (
    <div id="nivaran-app-root" className="min-h-screen flex flex-col bg-[#FAF9F5] text-[#1D2A31] font-sans antialiased">
      <div className="bg-[#1D2A31] text-[#E9EDE9] px-6 py-2.5 text-[11px] font-mono tracking-widest uppercase flex flex-col sm:flex-row items-center justify-between border-b border-teal-950/20 gap-2">
        <span className="flex items-center gap-1.5 font-bold">
          <Globe className="h-4 w-4 text-emerald-400" /> City signal network
        </span>
        <div className="flex gap-4 font-bold select-none text-right">
          <span>Intake: {isLoading ? "Syncing" : "Ready"}</span>
          <span>Live Tracking: {isLiveSyncConnected ? `On ${liveSyncAt ? new Date(liveSyncAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : ""}` : "Reconnecting"}</span>
          <span>Open311 Export: Enabled</span>
        </div>
      </div>

      <header className="bg-white border-b border-[#E1E5E1] sticky top-0 z-40 backdrop-blur-md bg-white/90">
        <div className="max-w-7xl mx-auto px-6 min-h-20 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <button className="flex items-center gap-3 text-left" onClick={() => setActiveTab("landing")}>
            <div className="h-11 w-11 bg-teal-800 hover:bg-teal-700 text-white font-extrabold rounded-xl flex items-center justify-center font-display tracking-tight text-xl shadow-lg shadow-teal-900/20">
              NV
            </div>
            <div>
              <h1 className="font-display font-black text-slate-900 text-lg tracking-tight leading-none">Nivaran</h1>
              <span className="text-[#5F6F7B] text-[11px] font-semibold mt-1 block">Civic repair network</span>
            </div>
          </button>

          <nav className="flex gap-1.5 text-xs font-extrabold tracking-wide uppercase overflow-x-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  id={`tab-select-${tab.id}`}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setSelectedIssueId(null);
                  }}
                  className={`flex items-center gap-2 h-10 px-4 rounded-xl cursor-pointer transition-all whitespace-nowrap ${
                    activeTab === tab.id
                      ? "bg-teal-800 text-white shadow-md shadow-teal-900/10"
                      : "text-slate-500 hover:text-slate-800 hover:bg-[#F2F4F2]"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {user ? (
            <div className="flex items-center gap-3 text-xs">
              <div className="text-right">
                <span className="block text-[10px] text-slate-400 font-bold uppercase">{user.role} account</span>
                <strong className="block text-slate-800">{user.name}</strong>
                {user.role === "citizen" && <span className="block text-teal-700 font-mono font-bold">{user.karma} karma</span>}
              </div>
              <button onClick={logout} className="h-10 w-10 rounded-xl border border-slate-200 hover:bg-slate-100 flex items-center justify-center text-slate-500 cursor-pointer">
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveTab("auth")}
                className={`h-10 px-4 rounded-xl text-xs font-extrabold uppercase tracking-wide transition cursor-pointer ${
                  activeTab === "auth"
                    ? "bg-teal-800 text-white shadow-md shadow-teal-900/10"
                    : "border border-[#E1E5E1] text-slate-700 hover:bg-slate-50"
                }`}
              >
                Sign In
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="flex-grow max-w-7xl mx-auto px-6 py-8 w-full">
        {activeTab === "how-to-use" && (
          <div className="space-y-8 animate-fade-in">
            <section className="bg-slate-950 text-white rounded-2xl border border-slate-800 shadow-2xl overflow-hidden civic-surface civic-shine">
              <div className="grid grid-cols-1 xl:grid-cols-[1.2fr_0.8fr] gap-0">
                <div className="p-6 md:p-7 border-b xl:border-b-0 xl:border-r border-slate-800">
                  <div className="flex flex-wrap items-center gap-2 mb-4">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-teal-500/15 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-teal-200 border border-teal-400/20">
                      <Sparkles className="h-3.5 w-3.5" /> civic intelligence
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400/10 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-amber-200 border border-amber-300/20">
                      community verified
                    </span>
                  </div>
                  <h2 className="font-display text-2xl md:text-3xl font-black tracking-tight">
                    Turn citizen evidence into verified civic action.
                  </h2>
                  <p className="mt-3 max-w-3xl text-sm md:text-[15px] text-slate-300 leading-relaxed">
                    Citizens submit location-tagged evidence, earn karma from community upvotes, and authorities get prioritized dispatch, Open311 export, and resolution verification.
                  </p>
                  <div className="mt-5 grid grid-cols-2 md:grid-cols-4 gap-3">
                    {[
                      { label: "Active reports", value: activeIssues.length, icon: AlertTriangle, tone: "text-rose-300" },
                      { label: "Critical/high", value: urgentIssues.length, icon: TimerReset, tone: "text-amber-300" },
                      { label: "Verified by locals", value: verifiedIssues.length, icon: ShieldCheck, tone: "text-sky-300" },
                      { label: "Resolved rate", value: `${resolvedRate}%`, icon: CheckCircle, tone: "text-emerald-300" }
                    ].map((metric) => {
                      const Icon = metric.icon;
                      return (
                        <div key={metric.label} className="rounded-xl bg-white/5 border border-white/10 p-3">
                          <div className={`flex items-center gap-2 text-xs font-bold ${metric.tone}`}>
                            <Icon className="h-4 w-4" />
                            {metric.label}
                          </div>
                          <div className="mt-2 font-mono text-2xl font-black text-white">{metric.value}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="p-6 md:p-7 bg-white/[0.03]">
                  <h3 className="text-xs font-extrabold uppercase tracking-widest text-slate-400 mb-4">
                    How work moves
                  </h3>
                  <div className="space-y-3">
                    {[
                      { icon: Map, title: "Map", body: "OpenStreetMap tiles, geolocation, route overlay, and issue markers." },
                      { icon: ShieldCheck, title: "Consensus", body: "Every unique upvote boosts issue priority and reporter karma." },
                      { icon: Route, title: "Routing", body: "Gemini explains safer routes using civic hazards and traffic sensitivity." },
                      { icon: Sparkles, title: "Insights", body: "Gemini summarizes weekly, monthly, and yearly improvement areas." }
                    ].map((agent) => {
                      const Icon = agent.icon;
                      return (
                        <div key={agent.title} className="grid grid-cols-[34px_1fr] gap-3 items-start">
                          <div className="h-8 w-8 rounded-lg bg-teal-500/15 border border-teal-300/20 text-teal-200 flex items-center justify-center">
                            <Icon className="h-4 w-4" />
                          </div>
                          <div>
                            <p className="text-sm font-extrabold text-white">{agent.title}</p>
                            <p className="text-xs text-slate-400 leading-relaxed">{agent.body}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-teal-100 bg-white shadow-sm overflow-hidden">
              <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr]">
                <div className="bg-teal-800 text-white p-5">
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-teal-100">Google technology proof</span>
                  <h2 className="font-display font-black text-xl mt-1">Built around AI Studio and Gemini.</h2>
                  <p className="text-xs text-teal-100 mt-2 leading-relaxed">The final AI Studio deployment should connect Firebase Auth, Firestore, Storage, and Cloud Run for production persistence.</p>
                </div>
                <div className="grid sm:grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
                  {[
                    { icon: Sparkles, title: "Gemini agents", body: "Evidence intake, route advice, authority dispatch, impact insights, and resolution checks." },
                    { icon: KeyRound, title: "AI Studio secrets", body: "Server-side Gemini calls use the AI Studio injected GEMINI_API_KEY, never a frontend key." },
                    { icon: Database, title: "Firebase handoff", body: "Data model is ready for Auth, Firestore collections, media storage, and security rules." },
                    { icon: Cloud, title: "Cloud Run ready", body: "Production build serves static UI and API with health readiness flags." }
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <div key={item.title} className="p-5">
                        <div className="h-9 w-9 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
                          <Icon className="h-4 w-4" />
                        </div>
                        <p className="font-extrabold text-slate-900 text-sm mt-3">{item.title}</p>
                        <p className="text-xs text-slate-500 leading-relaxed mt-1">{item.body}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            <section className="bg-white rounded-2xl border border-teal-100/40 p-6 md:p-8 shadow-sm">
              <h3 className="font-display text-lg font-black text-slate-900 mb-6 flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-teal-700" />
                Nivaran User Manual & Guide
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h4 className="font-extrabold text-teal-850 text-sm mb-4 border-b border-slate-100 pb-2 uppercase tracking-wide">For Citizens</h4>
                  <ul className="space-y-4 text-xs text-slate-600 leading-relaxed list-none pl-0">
                    <li className="flex gap-3">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-50 font-mono text-[10px] font-bold text-teal-800">1</span>
                      <div>
                        <strong>Locate & Report:</strong> Choose a location on the interactive map under the <em>Report</em> tab or let GPS fetch your coordinates, then describe the civic hazard.
                      </div>
                    </li>
                    <li className="flex gap-3">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-50 font-mono text-[10px] font-bold text-teal-800">2</span>
                      <div>
                        <strong>AI Hazard Analysis:</strong> Our server-side Gemini model instantly analyzes the report details, assigns severity tags, and highlights city safety impacts.
                      </div>
                    </li>
                    <li className="flex gap-3">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-50 font-mono text-[10px] font-bold text-teal-800">3</span>
                      <div>
                        <strong>Earn Karma points:</strong> Every unique upvote from fellow citizens on the <em>Community</em> tab validates your report, boosting its priority and rewarding you with Karma.
                      </div>
                    </li>
                    <li className="flex gap-3">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-50 font-mono text-[10px] font-bold text-teal-800">4</span>
                      <div>
                        <strong>Claim Goodies:</strong> Navigate to the <em>Goodies</em> page to redeem your hard-earned Karma for exciting community-focused rewards.
                      </div>
                    </li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-extrabold text-teal-850 text-sm mb-4 border-b border-slate-100 pb-2 uppercase tracking-wide">For Authorities</h4>
                  <ul className="space-y-4 text-xs text-slate-600 leading-relaxed list-none pl-0">
                    <li className="flex gap-3">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-50 font-mono text-[10px] font-bold text-teal-800">1</span>
                      <div>
                        <strong>Dispatch Queue:</strong> Access a live list of reported issues under the <em>Authority</em> dashboard, organized by severity levels and citizen consensus.
                      </div>
                    </li>
                    <li className="flex gap-3">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-50 font-mono text-[10px] font-bold text-teal-800">2</span>
                      <div>
                        <strong>Route Explanations:</strong> Let Gemini explain the safest routing paths taking hazardous sensitivity and traffic constraints into account.
                      </div>
                    </li>
                    <li className="flex gap-3">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-50 font-mono text-[10px] font-bold text-teal-800">3</span>
                      <div>
                        <strong>Open311 Standard:</strong> Instantly export issue evidence into Open311 GeoReport formatted datasets to communicate with legacy municipal systems.
                      </div>
                    </li>
                    <li className="flex gap-3">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-50 font-mono text-[10px] font-bold text-teal-800">4</span>
                      <div>
                        <strong>Resolution Verification:</strong> Mark resolved hazards as completed, which instantly updates community dashboards and rewards verified contributors.
                      </div>
                    </li>
                  </ul>
                </div>
              </div>
            </section>
          </div>
        )}

        {activeTab === "landing" && (
          <LandingPage
            currentUser={user}
            issues={issues}
            onNavigate={setActiveTab}
            onSelectIssue={(id) => setSelectedIssueId(id)}
          />
        )}

        {activeTab === "public-map" && (
          <div className="space-y-6 animate-fade-in">
            <div className="h-[600px] w-full bg-white border border-[#E1E5E1] rounded-3xl overflow-hidden p-2 relative shadow-sm">
              <PublicMap
                token={null}
                currentUser={null}
                issues={issues}
                selectedIssueId={selectedIssueId}
                onSelectIssue={(id) => setSelectedIssueId(id)}
              />
            </div>
            <AnimatePresence>
              {selectedIssueId && selectedIssue && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 15 }}
                  className="border-t border-slate-200 pt-8"
                >
                  <IssueDetail
                    token={token || ""}
                    issue={selectedIssue}
                    onClose={() => setSelectedIssueId(null)}
                    currentUser={user}
                    onUpdateIssue={handleUpdateIssue}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {activeTab === "auth" && !user && (
          <AuthPanel onAuth={handleAuth} />
        )}

        {activeTab === "citizen" && user && (
          <div id="tab-viewport-citizen" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-stretch leading-normal">
              <div className="lg:col-span-2">
                <ReportWizard
                  token={token || ""}
                  onSuccess={handleCreateIssueSuccess}
                  currentUser={user}
                  selectedMapLocation={mapPickedLocation}
                  onLocationChange={setMapPickedLocation}
                />
              </div>
              <div className="lg:col-span-3 flex flex-col justify-between">
                <PublicMap
                  token={token}
                  currentUser={user}
                  issues={issues}
                  selectedIssueId={selectedIssueId}
                  onSelectIssue={(id) => setSelectedIssueId(id)}
                  onMapClickPosition={setMapPickedLocation}
                />
              </div>
            </div>

            <AnimatePresence>
              {selectedIssueId && selectedIssue && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 15 }}
                  className="border-t border-slate-200 pt-8"
                >
                  <IssueDetail
                    token={token || ""}
                    issue={selectedIssue}
                    onClose={() => setSelectedIssueId(null)}
                    currentUser={user}
                    onUpdateIssue={handleUpdateIssue}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {activeTab === "community" && user && (
          <div className="space-y-6">
            <CommunityPage
              token={token || ""}
              onSelectIssue={(id) => setSelectedIssueId(id)}
              currentUser={user}
            />
            <AnimatePresence>
              {selectedIssueId && selectedIssue && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 15 }}
                  className="border-t border-slate-200 pt-8"
                >
                  <IssueDetail
                    token={token || ""}
                    issue={selectedIssue}
                    onClose={() => setSelectedIssueId(null)}
                    currentUser={user}
                    onUpdateIssue={handleUpdateIssue}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {activeTab === "authority" && user && user.role === "authority" && (
          <div id="tab-viewport-authority" className="space-y-6">
            <AnimatePresence mode="wait">
              {selectedIssueId && selectedIssue ? (
                <motion.div
                  key="detail-view"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-4"
                >
                  <button
                    id="btn-back-to-queue"
                    onClick={() => setSelectedIssueId(null)}
                    className="text-xs font-extrabold uppercase text-slate-500 hover:text-slate-800 flex items-center gap-1 cursor-pointer"
                  >
                    Back to Dispatch Queue
                  </button>
                  <IssueDetail
                    token={token || ""}
                    issue={selectedIssue}
                    onClose={() => setSelectedIssueId(null)}
                    currentUser={user}
                    onUpdateIssue={handleUpdateIssue}
                  />
                </motion.div>
              ) : (
                <motion.div key="queue-view" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
                  <AuthorityDashboard token={token || ""} issues={issues} onSelectIssue={(id) => setSelectedIssueId(id)} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {activeTab === "impact" && (
          <ImpactDashboard token={token} />
        )}

        {activeTab === "rewards" && user && user.role === "citizen" && (
          <RewardsPanel token={token || ""} currentUser={user} onUpdateUser={setUser} />
        )}

        {activeTab === "profile" && user && (
          <div className="space-y-6">
            <ProfilePanel currentUser={user} onLogout={logout} token={token || ""} onUpdateUser={setUser} />
            <AnimatePresence>
              {selectedIssueId && selectedIssue && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 15 }}
                  className="border-t border-slate-200 pt-8"
                >
                  <IssueDetail
                    token={token || ""}
                    issue={selectedIssue}
                    onClose={() => setSelectedIssueId(null)}
                    currentUser={user}
                    onUpdateIssue={handleUpdateIssue}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </main>

      <footer className="bg-white border-t border-[#E1E5E1] py-8 text-xs text-[#5F6F7B]">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4 font-semibold">
          <div className="flex items-center gap-2">
            <strong>Nivaran</strong>
            <span>-</span>
            <span>Vibe2Ship Community Hero Build</span>
          </div>
          <a href="https://wiki.open311.org/GeoReport_v2/" target="_blank" rel="noreferrer" className="hover:text-slate-900 transition flex items-center gap-1">
            Open311 Standard Documentation <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </footer>
    </div>
  );
}
