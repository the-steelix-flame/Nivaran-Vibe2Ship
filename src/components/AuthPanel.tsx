/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { KeyRound, ShieldAlert, Sparkles, UserRound, ArrowRight, Loader2, Info } from "lucide-react";
import { PublicUser } from "../types";

interface AuthPanelProps {
  onAuth: (token: string, user: PublicUser) => void;
}

export default function AuthPanel({ onAuth }: AuthPanelProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState<"citizen" | "authority">("citizen");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDemoLoading, setIsDemoLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    const endpoint = isLogin ? "/api/auth/login" : "/api/auth/signup";
    const body: Record<string, any> = { email, password };
    if (!isLogin) {
      body.name = name;
      body.role = role;
      if (role === "authority") {
        body.inviteCode = inviteCode;
      }
    }

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Authentication failed.");
      }

      onAuth(data.token, data.user);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoLogin = async (demoRole: "citizen" | "authority") => {
    setError(null);
    setIsDemoLoading(true);

    try {
      // First, trigger /api/demo/load to prepare the scenario
      const loadRes = await fetch("/api/demo/load", { method: "POST" });
      if (!loadRes.ok) {
        console.warn("Demo scenario loading failed, continuing to login anyway.");
      }

      // Perform login using demo credentials
      const demoEmail = demoRole === "citizen" ? "citizen@demo.nivaran.local" : "authority@demo.nivaran.local";
      const demoPassword = "Demo@12345";

      const loginRes = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: demoEmail, password: demoPassword }),
      });

      const data = await loginRes.json();
      if (!loginRes.ok) {
        throw new Error(data.error || "Demo login failed.");
      }

      onAuth(data.token, data.user);
    } catch (err: any) {
      setError(`Demo login failed: ${err.message}`);
    } finally {
      setIsDemoLoading(false);
    }
  };

  return (
    <div id="auth-panel-container" className="min-h-screen flex items-center justify-center bg-[#FAF9F5] p-6 font-sans">
      <div className="w-full max-w-md bg-white rounded-3xl border border-[#E1E5E1] shadow-2xl overflow-hidden civic-surface flex flex-col">
        {/* Header decoration */}
        <div className="bg-[#1D2A31] p-6 text-white text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(20,184,166,0.15),transparent)] pointer-events-none" />
          <div className="h-12 w-12 bg-teal-800 text-white font-extrabold rounded-2xl flex items-center justify-center text-2xl mx-auto shadow-lg mb-3">
            NV
          </div>
          <h2 className="font-display font-black text-2xl tracking-tight leading-none">Nivaran</h2>
          <p className="text-slate-400 text-xs font-semibold tracking-wider uppercase mt-1.5">Civic repair network</p>
        </div>

        <div className="p-7 flex-grow flex flex-col gap-6">
          {/* Tabs for Login / Register */}
          <div className="flex bg-[#F2F4F2] p-1 rounded-xl">
            <button
              onClick={() => { setIsLogin(true); setError(null); }}
              className={`flex-1 py-2 px-3 text-xs font-bold rounded-lg transition-all ${
                isLogin ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => { setIsLogin(false); setError(null); }}
              className={`flex-1 py-2 px-3 text-xs font-bold rounded-lg transition-all ${
                !isLogin ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Register
            </button>
          </div>

          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-medium flex items-start gap-2.5">
              <ShieldAlert className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Core Auth Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <>
                <div>
                  <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-1.5">Full Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full h-11 px-3.5 bg-white border border-[#E1E5E1] rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700 placeholder-slate-450 text-slate-900"
                  />
                </div>

                {/* Role Switcher */}
                <div>
                  <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-1.5">Register As</label>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setRole("citizen")}
                      className={`h-11 border rounded-xl flex items-center justify-center gap-2 text-xs font-extrabold transition-all cursor-pointer ${
                        role === "citizen"
                          ? "border-teal-700 bg-teal-50/30 text-teal-900"
                          : "border-[#E1E5E1] text-slate-500 hover:text-slate-850 hover:bg-[#F2F4F2]"
                      }`}
                    >
                      <UserRound className="h-4 w-4" />
                      Citizen
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole("authority")}
                      className={`h-11 border rounded-xl flex items-center justify-center gap-2 text-xs font-extrabold transition-all cursor-pointer ${
                        role === "authority"
                          ? "border-teal-700 bg-teal-50/30 text-teal-900"
                          : "border-[#E1E5E1] text-slate-500 hover:text-slate-850 hover:bg-[#F2F4F2]"
                      }`}
                    >
                      <ShieldAlert className="h-4 w-4" />
                      Authority
                    </button>
                  </div>
                </div>

                {role === "authority" && (
                  <div>
                    <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-1.5">Authority Invite Code</label>
                    <input
                      type="text"
                      required
                      value={inviteCode}
                      onChange={(e) => setInviteCode(e.target.value)}
                      placeholder="Enter invite code (e.g. municipal official code)"
                      className="w-full h-11 px-3.5 bg-white border border-[#E1E5E1] rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700 placeholder-slate-450 text-slate-900"
                    />
                  </div>
                )}
              </>
            )}

            <div>
              <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-1.5">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="w-full h-11 px-3.5 bg-white border border-[#E1E5E1] rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700 placeholder-slate-450 text-slate-900"
              />
            </div>

            <div>
              <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-1.5">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full h-11 px-3.5 bg-white border border-[#E1E5E1] rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700 placeholder-slate-450 text-slate-900"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading || isDemoLoading}
              className="w-full h-11 bg-teal-800 hover:bg-teal-700 text-white rounded-xl text-xs font-extrabold tracking-wide uppercase transition-all shadow-md shadow-teal-950/10 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  {isLogin ? "Sign In" : "Register"}
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-slate-200"></div>
            <span className="flex-shrink mx-3 text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">Judge Demo Mode</span>
            <div className="flex-grow border-t border-slate-200"></div>
          </div>

          {/* Judge Demo Trigger Buttons */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => handleDemoLogin("citizen")}
              disabled={isLoading || isDemoLoading}
              className="h-11 rounded-xl bg-amber-50 border border-amber-200 hover:bg-amber-100/60 text-amber-900 text-xs font-extrabold flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50 shadow-sm"
            >
              <UserRound className="h-4 w-4 text-amber-700" />
              Citizen Demo
            </button>
            <button
              onClick={() => handleDemoLogin("authority")}
              disabled={isLoading || isDemoLoading}
              className="h-11 rounded-xl bg-teal-50 border border-teal-200 hover:bg-teal-100/60 text-teal-900 text-xs font-extrabold flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50 shadow-sm"
            >
              <KeyRound className="h-4 w-4 text-teal-700" />
              Authority Demo
            </button>
          </div>

          <div className="rounded-xl bg-[#FAF9F5] p-3 text-[10px] text-slate-500 font-medium flex gap-2 border border-[#E1E5E1]">
            <Info className="h-4 w-4 shrink-0 text-slate-400 mt-0.5" />
            <p className="leading-relaxed">
              <strong>Tip for evaluation:</strong> Demo buttons load a realistic 3-issue civic case file scenario automatically, configuring sample reports, user karma, comments, and resolved actions instantly.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
