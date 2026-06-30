/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  Building, AlertTriangle, ShieldAlert, CheckCircle, Clock, Search, Filter,
  Sparkles, Loader2, ArrowRight, Kanban, ListFilter, ClipboardList, Info, Flame, MapPin
} from "lucide-react";
import { Issue, Status, IssueType, Severity } from "../types";

interface AuthorityDashboardProps {
  token: string;
  issues: Issue[];
  onSelectIssue: (id: string) => void;
}

export default function AuthorityDashboard({ token, issues, onSelectIssue }: AuthorityDashboardProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all_active");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [severityFilter, setSeverityFilter] = useState<string>("all");

  // Gemini Briefing State
  const [isGeneratingBrief, setIsGeneratingBrief] = useState(false);
  const [briefData, setBriefData] = useState<any | null>(null);
  const [briefError, setBriefError] = useState<string | null>(null);

  const activeIssues = issues.filter(i => i.status !== "resolved" && i.status !== "duplicate");
  const urgentIssues = issues.filter(i => i.status !== "resolved" && (i.severity === "critical" || i.severity === "high"));
  const resolvedIssues = issues.filter(i => i.status === "resolved");

  const generateBriefing = async () => {
    setIsGeneratingBrief(true);
    setBriefError(null);
    try {
      const response = await fetch("/api/ai/authority-priority", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to generate AI briefing.");
      setBriefData(data);
    } catch (err: any) {
      setBriefError(err.message);
    } finally {
      setIsGeneratingBrief(false);
    }
  };

  const getStatusColor = (s: Status) => {
    switch (s) {
      case "resolved": return "bg-emerald-50 text-emerald-800 border-emerald-200";
      case "duplicate": return "bg-slate-50 text-slate-500 border-slate-200";
      case "in_progress": return "bg-amber-50 text-amber-800 border-amber-200";
      case "verified": return "bg-sky-50 text-sky-800 border-sky-200";
      case "routed": return "bg-teal-50 text-teal-800 border-teal-200";
      default: return "bg-[#FAF9F5] text-slate-700 border-slate-200";
    }
  };

  const filteredIssues = issues.filter((issue) => {
    // Search Term
    const matchesSearch =
      issue.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      issue.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      issue.location.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
      issue.description.toLowerCase().includes(searchTerm.toLowerCase());

    // Status Filter
    let matchesStatus = true;
    if (statusFilter === "all_active") {
      matchesStatus = issue.status !== "resolved" && issue.status !== "duplicate";
    } else if (statusFilter !== "all") {
      matchesStatus = issue.status === statusFilter;
    }

    // Category Filter
    const matchesCategory = categoryFilter === "all" || issue.category === categoryFilter;

    // Severity Filter
    const matchesSeverity = severityFilter === "all" || issue.severity === severityFilter;

    return matchesSearch && matchesStatus && matchesCategory && matchesSeverity;
  });

  return (
    <div id="authority-dashboard-container" className="space-y-6 leading-relaxed">
      {/* Top Welcome Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-black text-slate-900 text-xl tracking-tight flex items-center gap-2">
            <Building className="h-5.5 w-5.5 text-teal-800" />
            Authority Command Center
          </h2>
          <p className="text-slate-500 text-xs mt-1">Supervise hyperlocal civic reports, schedule crew dispatches, and audit resolution proofs.</p>
        </div>

        <button
          onClick={generateBriefing}
          disabled={isGeneratingBrief}
          className="h-10 px-5 bg-teal-800 hover:bg-teal-700 text-white rounded-xl text-xs font-extrabold flex items-center gap-2 tracking-wide uppercase transition shadow-md shadow-teal-950/10 cursor-pointer disabled:opacity-50 self-start md:self-auto"
        >
          {isGeneratingBrief ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Compiling briefs...
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              Generate Dispatch Brief
            </>
          )}
        </button>
      </div>

      {/* Top Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Active civic cases", value: activeIssues.length, icon: AlertTriangle, color: "text-amber-700 bg-amber-50 border-amber-200" },
          { label: "Critical / high urgency", value: urgentIssues.length, icon: Flame, color: "text-rose-700 bg-rose-50 border-rose-200" },
          { label: "Resolution rate", value: `${issues.length ? Math.round((resolvedIssues.length / issues.length) * 100) : 0}%`, icon: CheckCircle, color: "text-emerald-700 bg-emerald-50 border-emerald-200" },
          { label: "Consensus verifications", value: issues.reduce((sum, i) => sum + i.verifications, 0), icon: Kanban, color: "text-sky-700 bg-sky-50 border-sky-200" }
        ].map((m, idx) => {
          const Icon = m.icon;
          return (
            <div key={idx} className={`p-4 rounded-2xl border ${m.color} shadow-sm`}>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider opacity-90">
                <Icon className="h-4 w-4" />
                {m.label}
              </div>
              <div className="mt-2 font-mono text-2xl font-black">{m.value}</div>
            </div>
          );
        })}
      </div>

      {/* Gemini Dispatch Briefing results */}
      {briefError && (
        <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-medium">
          Error generating Gemini operational priority briefs: {briefError}
        </div>
      )}

      {briefData && (
        <div className="p-5 bg-slate-950 text-white rounded-2xl border border-slate-800 shadow-xl space-y-4 animate-fade-in relative overflow-hidden civic-surface civic-shine">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(20,184,166,0.08),transparent)] pointer-events-none" />
          
          <div className="flex justify-between items-center border-b border-slate-800 pb-3">
            <h3 className="font-display font-black text-sm uppercase tracking-wide text-emerald-400 flex items-center gap-2">
              <Sparkles className="h-4 w-4" />
              Gemini Municipal Operations Briefing
            </h3>
            <button
              onClick={() => setBriefData(null)}
              className="text-xs font-extrabold text-slate-400 hover:text-white uppercase tracking-wider"
            >
              Dismiss
            </button>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed font-medium bg-white/5 p-3.5 rounded-xl border border-white/10">
            <strong>Executive Summary:</strong> {briefData.executiveSummary}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
            <div className="space-y-2">
              <h4 className="font-bold text-orange-400 uppercase tracking-wide border-b border-slate-800 pb-1 flex items-center gap-1">
                <AlertTriangle className="h-3.5 w-3.5" /> Crew Sequencing & Dispatch
              </h4>
              <ul className="list-disc pl-4 space-y-1 text-slate-300">
                {briefData.crewSequencing?.map((item: string, i: number) => <li key={i}>{item}</li>)}
              </ul>
            </div>

            <div className="space-y-2">
              <h4 className="font-bold text-sky-400 uppercase tracking-wide border-b border-slate-800 pb-1 flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" /> SLA Breach Risks
              </h4>
              <ul className="list-disc pl-4 space-y-1 text-slate-300">
                {briefData.slaBreachRisks?.map((item: string, i: number) => <li key={i}>{item}</li>)}
              </ul>
            </div>

            <div className="space-y-2">
              <h4 className="font-bold text-emerald-400 uppercase tracking-wide border-b border-slate-800 pb-1 flex items-center gap-1">
                <Building className="h-3.5 w-3.5" /> Duplicate Clusters & Resources
              </h4>
              <ul className="list-disc pl-4 space-y-1 text-slate-300">
                {briefData.duplicateClusters?.map((item: string, i: number) => <li key={i}>{item}</li>)}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="p-4 bg-white rounded-2xl border border-[#E1E5E1] grid grid-cols-1 md:grid-cols-4 gap-3 items-center shadow-sm">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by ID, title, ward..."
            className="w-full h-10 pl-10 pr-3.5 bg-[#FAF9F5] border border-[#E1E5E1] rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700 text-slate-900"
          />
        </div>

        {/* Status Filter */}
        <div className="relative">
          <ListFilter className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full h-10 pl-10 pr-3.5 bg-[#FAF9F5] border border-[#E1E5E1] rounded-xl text-xs font-semibold focus:outline-none text-slate-800 cursor-pointer"
          >
            <option value="all_active">Active Cases Only</option>
            <option value="all">All Cases (incl. Resolved)</option>
            <option value="reported">Reported</option>
            <option value="verified">Verified</option>
            <option value="routed">Routed</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="duplicate">Duplicates</option>
          </select>
        </div>

        {/* Category Filter */}
        <div className="relative">
          <Filter className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full h-10 pl-10 pr-3.5 bg-[#FAF9F5] border border-[#E1E5E1] rounded-xl text-xs font-semibold focus:outline-none text-slate-800 cursor-pointer"
          >
            <option value="all">All Categories</option>
            <option value="pothole">Potholes</option>
            <option value="water_leak">Water Leaks</option>
            <option value="garbage">Garbage Pile</option>
            <option value="streetlight">Streetlight Failures</option>
            <option value="drainage">Drainage</option>
            <option value="road_damage">Road Damage</option>
            <option value="other">Other concerns</option>
          </select>
        </div>

        {/* Severity Filter */}
        <div className="relative">
          <AlertTriangle className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="w-full h-10 pl-10 pr-3.5 bg-[#FAF9F5] border border-[#E1E5E1] rounded-xl text-xs font-semibold focus:outline-none text-slate-800 cursor-pointer"
          >
            <option value="all">All Severities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>
      </div>

      {/* Issues Queue List */}
      <div className="border border-[#E1E5E1] rounded-2xl overflow-hidden bg-white shadow-sm">
        <div className="bg-[#FAF9F5] px-6 py-4 border-b border-[#E1E5E1] flex justify-between items-center">
          <h3 className="font-display font-black text-slate-900 text-xs uppercase tracking-wide flex items-center gap-2">
            <ClipboardList className="h-4 w-4 text-teal-800" />
            Active Dispatch Queue ({filteredIssues.length} items matched)
          </h3>
          <span className="text-[10px] text-slate-500 font-extrabold font-mono uppercase tracking-wider">Open311 Sync Feed</span>
        </div>

        <div className="divide-y divide-slate-100">
          {filteredIssues.length > 0 ? (
            filteredIssues.map((issue) => (
              <div
                key={issue.id}
                id={`queue-item-${issue.id}`}
                onClick={() => onSelectIssue(issue.id)}
                className="px-6 py-4.5 hover:bg-[#FAF9F5] transition flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer group"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-bold text-slate-400 font-mono select-all">#{issue.id.slice(0, 8)}</span>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase border ${getStatusColor(issue.status)}`}>
                      {issue.status.replace("_", " ")}
                    </span>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-teal-50 text-teal-800 uppercase">
                      {issue.category.replace("_", " ")}
                    </span>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-rose-50 text-rose-800 uppercase gap-0.5">
                      <Flame className="h-2.5 w-2.5" /> {issue.severity}
                    </span>
                  </div>
                  <h4 className="font-bold text-slate-850 group-hover:text-teal-800 transition text-sm truncate">{issue.title}</h4>
                  <p className="text-[11px] font-semibold text-slate-500 truncate flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" /> {issue.location.address}
                  </p>
                </div>

                <div className="flex items-center gap-6 shrink-0 justify-between sm:justify-start">
                  <div className="text-right">
                    <span className="block text-[10px] text-slate-400 font-extrabold uppercase tracking-wide">Urgency priority</span>
                    <strong className="block text-slate-800 font-mono text-base">{issue.urgencyScore}/100</strong>
                  </div>
                  <div className="text-right">
                    <span className="block text-[10px] text-slate-400 font-extrabold uppercase tracking-wide">Verifications</span>
                    <strong className="block text-slate-800 font-mono text-base">{issue.verifications} votes</strong>
                  </div>
                  <div className="h-8 w-8 bg-slate-50 group-hover:bg-teal-800 group-hover:text-white transition rounded-xl flex items-center justify-center text-slate-400">
                    <ArrowRight className="h-4 w-4" />
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="p-8 text-center text-slate-400">
              <Info className="h-8 w-8 mx-auto mb-2 text-slate-300" />
              <p className="text-xs font-semibold">No active issues match the selected filters.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
