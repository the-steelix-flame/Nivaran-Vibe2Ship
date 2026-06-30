/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { User, Award, Shield, FileText, CheckCircle, LogOut, Mail, Calendar, Trophy, Zap, Loader2, RefreshCw, XCircle, Gift } from "lucide-react";
import { PublicUser, RewardRedemption } from "../types";

interface ProfilePanelProps {
  currentUser: PublicUser;
  onLogout: () => void;
  token: string;
  onUpdateUser: (user: PublicUser) => void;
}

export default function ProfilePanel({ currentUser, onLogout, token, onUpdateUser }: ProfilePanelProps) {
  const [redemptions, setRedemptions] = useState<RewardRedemption[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isCancelling, setIsCancelling] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const fetchRedemptions = async () => {
    if (!token) return;
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/rewards/redemptions", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setRedemptions(data);
      } else {
        throw new Error("Failed to fetch redemptions list.");
      }
    } catch (err: any) {
      console.warn(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRedemptions();
  }, [currentUser.id]);

  const handleCancelRedemption = async (id: string, title: string) => {
    if (!token) return;
    setIsCancelling(id);
    setError(null);
    setSuccess(null);
    try {
      const response = await fetch(`/api/rewards/redemptions/${id}/cancel`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to cancel redemption.");
      }

      setSuccess(`Voucher for "${title}" cancelled. Points refunded successfully!`);
      onUpdateUser(data.user);
      // Update local state
      setRedemptions(prev => prev.map(r => r.id === id ? { ...r, status: "cancelled" } : r));
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsCancelling(null);
    }
  };

  const getReputationLevel = (karma: number) => {
    if (karma < 100) return { title: "Civic Novice", icon: Zap, color: "text-amber-600 bg-amber-50 border-amber-200" };
    if (karma < 300) return { title: "Local Guardian", icon: Trophy, color: "text-blue-600 bg-blue-50 border-blue-200" };
    if (karma < 600) return { title: "Neighborhood Hero", icon: Award, color: "text-teal-800 bg-teal-50 border-teal-200" };
    return { title: "Civic Champion", icon: Shield, color: "text-emerald-700 bg-emerald-50 border-emerald-200" };
  };

  const rep = getReputationLevel(currentUser.karma);
  const RepIcon = rep.icon;

  return (
    <div id="profile-panel-container" className="max-w-2xl mx-auto space-y-6 leading-relaxed">
      <div>
        <h2 className="font-display font-black text-slate-900 text-xl tracking-tight">Your Civic Profile</h2>
        <p className="text-slate-500 text-xs mt-1">Review your verified civic contribution statistics and local impact status.</p>
      </div>

      {error && (
        <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-medium flex gap-2.5">
          <XCircle className="h-4.5 w-4.5 shrink-0 text-rose-600 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-medium flex gap-3 shadow-sm">
          <CheckCircle className="h-5 w-5 shrink-0 text-emerald-600 mt-0.5 bg-emerald-100 rounded-full p-0.5" />
          <span>{success}</span>
        </div>
      )}

      <div className="bg-white border border-[#E1E5E1] rounded-2xl p-6 shadow-sm space-y-6">
        {/* User Card */}
        <div className="flex flex-col sm:flex-row items-center gap-5 pb-6 border-b border-slate-100 text-center sm:text-left">
          <div className="h-16 w-16 bg-[#1D2A31] text-white font-extrabold rounded-2xl flex items-center justify-center text-2xl shadow-md">
            {currentUser.name.slice(0, 2).toUpperCase()}
          </div>
          <div className="space-y-1 flex-grow">
            <h3 className="font-display font-black text-slate-900 text-lg tracking-tight">{currentUser.name}</h3>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 text-xs font-semibold text-slate-500">
              <span className="flex items-center gap-1"><Mail className="h-4 w-4" /> {currentUser.email}</span>
              <span className="flex items-center gap-1"><Calendar className="h-4 w-4" /> Joined {new Date(currentUser.createdAt || Date.now()).toLocaleDateString()}</span>
            </div>
          </div>
          <span className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-extrabold uppercase tracking-wide border ${rep.color}`}>
            <RepIcon className="h-4 w-4" />
            {rep.title}
          </span>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Karma Balance", value: `${currentUser.karma} pts`, desc: "Available for rewards", icon: Award },
            { label: "Redeemed Karma", value: `${currentUser.redeemedKarma || 0} pts`, desc: "Goodies claimed", icon: Trophy },
            { label: "Reports Filed", value: currentUser.reportCount || 0, desc: "Hazard cases logged", icon: FileText },
            { label: "Verifications Cast", value: currentUser.verificationCount || 0, desc: "Community upvotes", icon: CheckCircle }
          ].map((s, idx) => {
            const Icon = s.icon;
            return (
              <div key={idx} className="p-4 bg-[#FAF9F5] border border-[#E1E5E1]/60 rounded-xl space-y-1.5">
                <div className="flex justify-between items-center text-[10px] text-slate-450 font-extrabold uppercase tracking-wider">
                  <span>{s.label}</span>
                  <Icon className="h-3.5 w-3.5 text-teal-850" />
                </div>
                <div className="font-mono text-xl font-black text-slate-900">{s.value}</div>
                <p className="text-[9px] text-slate-400 font-medium leading-none">{s.desc}</p>
              </div>
            );
          })}
        </div>

        {/* Redemptions History */}
        <div className="border border-[#E1E5E1] rounded-2xl overflow-hidden bg-white shadow-sm">
          <div className="bg-[#FAF9F5] px-5 py-3 border-b border-[#E1E5E1] flex justify-between items-center">
            <h4 className="font-display font-black text-slate-900 text-xs uppercase tracking-wide flex items-center gap-1.5">
              <Gift className="h-4 w-4 text-teal-850" />
              Your Redeemed Vouchers & Rewards
            </h4>
            <button
              onClick={fetchRedemptions}
              disabled={isLoading}
              className="text-slate-400 hover:text-teal-800 transition disabled:opacity-50"
              title="Refresh redemptions"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? "animate-spin text-teal-800" : ""}`} />
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {isLoading ? (
              <div className="p-6 text-center flex flex-col items-center justify-center gap-2">
                <Loader2 className="h-5 w-5 animate-spin text-teal-800" />
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Loading your goodies...</p>
              </div>
            ) : redemptions.length > 0 ? (
              redemptions.map((redemption) => {
                const isRequested = redemption.status === "requested";
                
                const statusColors = {
                  requested: "bg-amber-50 text-amber-800 border-amber-200",
                  approved: "bg-blue-50 text-blue-800 border-blue-200",
                  fulfilled: "bg-emerald-50 text-emerald-800 border-emerald-200",
                  rejected: "bg-rose-50 text-rose-800 border-rose-200",
                  cancelled: "bg-slate-50 text-slate-500 border-slate-200"
                }[redemption.status] || "bg-slate-50 text-slate-500 border-slate-200";

                return (
                  <div key={redemption.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h5 className="font-bold text-slate-900 text-xs">{redemption.rewardTitle}</h5>
                        <span className={`px-2 py-0.5 rounded text-[8px] font-extrabold uppercase tracking-wide border font-mono ${statusColors}`}>
                          {redemption.status}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-450 font-semibold font-mono">
                        Redeemed for {redemption.karmaCost} pts • {new Date(redemption.requestedAt).toLocaleDateString()} at {new Date(redemption.requestedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>

                    {isRequested && (
                      <button
                        onClick={() => handleCancelRedemption(redemption.id, redemption.rewardTitle)}
                        disabled={isCancelling !== null}
                        className="h-8 px-3.5 bg-rose-50 border border-rose-200 hover:bg-rose-100 text-rose-800 text-[10px] font-extrabold uppercase tracking-wider rounded-lg transition flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50 shrink-0"
                      >
                        {isCancelling === redemption.id ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <>
                            <XCircle className="h-3.5 w-3.5" />
                            Cancel & Refund
                          </>
                        )}
                      </button>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="p-6 text-center text-slate-400 text-xs font-semibold">
                You haven't claimed any rewards yet. Head over to the Goodies catalog to redeem your points!
              </div>
            )}
          </div>
        </div>

        {/* Action / Logout */}
        <div className="pt-4 flex flex-col sm:flex-row justify-between items-center gap-4 border-t border-slate-100">
          <p className="text-[11px] text-slate-500 font-medium text-center sm:text-left">
            Your credentials are secure. All action histories are geocoded to protect ward privacy and integrity.
          </p>
          <button
            onClick={onLogout}
            className="h-10 px-5 bg-rose-50 border border-rose-200 hover:bg-rose-100 text-rose-800 text-xs font-extrabold tracking-wide uppercase rounded-xl transition flex items-center justify-center gap-2 cursor-pointer shrink-0"
          >
            <LogOut className="h-4 w-4" />
            Sign Out Account
          </button>
        </div>
      </div>
    </div>
  );
}
