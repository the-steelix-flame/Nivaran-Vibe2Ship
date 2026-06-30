/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import {
  Sparkles, TrendingUp, AlertCircle, Award, BarChart2, CheckCircle, Flame,
  FileText, ShieldAlert, Coins, RefreshCw, Loader2, DollarSign, Calendar
} from "lucide-react";

interface ImpactDashboardProps {
  token?: string | null;
}

export default function ImpactDashboard({ token }: ImpactDashboardProps) {
  const [period, setPeriod] = useState<"weekly" | "monthly" | "yearly">("weekly");
  const [insights, setInsights] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchInsights = async () => {
    setIsLoading(true);
    setError(null);
    try {
      if (!token) {
        throw new Error("Please register or sign in to unlock dynamic, live Gemini AI impact analytics and ward budget signal models.");
      }
      const response = await fetch(`/api/ai/impact-insights?period=${period}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || data.error || "Failed to load impact analytics.");
      }
      setInsights(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchInsights();
  }, [period]);

  return (
    <div id="impact-dashboard-container" className="space-y-6 leading-relaxed">
      {/* Header with period toggle */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-black text-slate-900 text-xl tracking-tight flex items-center gap-2">
            <TrendingUp className="h-5.5 w-5.5 text-teal-850" />
            Hyperlocal Impact & Insights
          </h2>
          <p className="text-slate-500 text-xs mt-1">Gemini AI analyzes civic reporting clusters to identify root causes, budget signals, and preventive plans.</p>
        </div>

        <div className="flex bg-[#F2F4F2] p-1 rounded-xl self-start md:self-auto">
          {(["weekly", "monthly", "yearly"] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`py-1.5 px-3 text-[11px] font-extrabold rounded-lg capitalize transition-all cursor-pointer ${
                period === p ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="p-16 text-center bg-white border border-[#E1E5E1] rounded-2xl flex flex-col items-center justify-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-teal-800" />
          <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Gemini compiling civic trends and budget signals...</p>
        </div>
      ) : error ? (
        <div className="p-6 bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl text-xs font-medium space-y-3">
          <p>Unable to load impact insights: {error}</p>
          <button
            onClick={fetchInsights}
            className="h-8 px-4 bg-rose-100 hover:bg-rose-200 text-rose-900 text-[11px] font-extrabold rounded-lg transition-all cursor-pointer"
          >
            Retry Analytics Compilation
          </button>
        </div>
      ) : insights ? (
        <div className="space-y-6 animate-fade-in">
          {/* Executive Summary Block */}
          <div className="p-6 bg-teal-800 text-white rounded-2xl border border-teal-900 shadow-lg relative overflow-hidden flex flex-col md:flex-row gap-6 items-start">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(20,184,166,0.25),transparent)] pointer-events-none" />
            <div className="h-12 w-12 bg-teal-900 border border-teal-700/50 rounded-xl flex items-center justify-center shrink-0 self-center md:self-start">
              <Sparkles className="h-6 w-6 text-emerald-400" />
            </div>
            <div className="space-y-2">
              <span className="text-[9px] font-extrabold tracking-widest uppercase bg-teal-900 border border-teal-750 text-emerald-400 px-2 py-0.5 rounded font-mono">
                {period} analytical summary
              </span>
              <h3 className="font-display font-black text-lg tracking-tight">Predictive Hazard Insights</h3>
              <p className="text-teal-100 text-xs leading-relaxed">{insights.summary}</p>
            </div>
          </div>

          {/* Grid Layout: Core insights */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Root Causes & Maintenance */}
            <div className="bg-white border border-[#E1E5E1] p-5 rounded-2xl shadow-sm space-y-4">
              <h4 className="font-display font-black text-xs uppercase tracking-wide text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-1.5">
                <FileText className="h-4 w-4 text-teal-800" />
                Root Causes & Material Triggers
              </h4>
              <ul className="space-y-2.5">
                {insights.rootCauses?.map((item: string, idx: number) => (
                  <li key={idx} className="flex gap-2.5 items-start text-xs font-medium text-slate-800">
                    <span className="h-5 w-5 bg-[#FAF9F5] border border-[#E1E5E1] text-slate-500 rounded font-mono text-[10px] font-bold flex items-center justify-center shrink-0">{idx + 1}</span>
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Preventive Maintenance Plan */}
            <div className="bg-white border border-[#E1E5E1] p-5 rounded-2xl shadow-sm space-y-4">
              <h4 className="font-display font-black text-xs uppercase tracking-wide text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-1.5">
                <ShieldAlert className="h-4 w-4 text-teal-800" />
                Preventive Maintenance Playbook
              </h4>
              <ul className="space-y-2.5">
                {insights.preventiveMaintenancePlan?.map((item: string, idx: number) => (
                  <li key={idx} className="flex gap-2.5 items-start text-xs font-medium text-slate-800">
                    <CheckCircle className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Budget & Policy Signals */}
            <div className="bg-white border border-[#E1E5E1] p-5 rounded-2xl shadow-sm space-y-4">
              <h4 className="font-display font-black text-xs uppercase tracking-wide text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-1.5">
                <Coins className="h-4 w-4 text-teal-800" />
                Capital Budget Allocation Signals
              </h4>
              <ul className="space-y-2.5">
                {insights.budgetSignals?.map((item: string, idx: number) => (
                  <li key={idx} className="flex gap-2.5 items-start text-xs font-medium text-slate-800 bg-[#FAF9F5] p-3 rounded-xl border border-[#E1E5E1]/60">
                    <DollarSign className="h-4.5 w-4.5 text-teal-850 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Warnings and Policy Recommendations */}
            <div className="bg-white border border-[#E1E5E1] p-5 rounded-2xl shadow-sm space-y-4">
              <h4 className="font-display font-black text-xs uppercase tracking-wide text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-1.5">
                <AlertCircle className="h-4 w-4 text-teal-800" />
                Data Quality & Policy Signals
              </h4>
              <div className="space-y-4 text-xs font-medium text-slate-800">
                <div className="space-y-1.5">
                  <span className="block text-[10px] text-slate-400 font-extrabold uppercase tracking-wide">Infrastructure Policy Warnings</span>
                  <ul className="list-disc pl-4 space-y-1 text-slate-700">
                    {insights.policySignals?.map((item: string, idx: number) => <li key={idx}>{item}</li>)}
                  </ul>
                </div>
                <div className="border-t border-slate-100 pt-3 space-y-1.5">
                  <span className="block text-[10px] text-slate-400 font-extrabold uppercase tracking-wide">Data gaps & reporting errors</span>
                  <ul className="list-disc pl-4 space-y-1 text-slate-650">
                    {insights.dataQualityWarnings?.map((item: string, idx: number) => <li key={idx}>{item}</li>)}
                  </ul>
                </div>
              </div>
            </div>

          </div>
        </div>
      ) : (
        <div className="p-8 text-center text-slate-400">
          <TrendingUp className="h-8 w-8 mx-auto mb-2 text-slate-300" />
          <p className="text-xs font-semibold">Select a period to load impact trends.</p>
        </div>
      )}
    </div>
  );
}
