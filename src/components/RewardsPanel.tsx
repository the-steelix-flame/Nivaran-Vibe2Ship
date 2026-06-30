/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Award, Check, AlertCircle, ShoppingBag, Loader2, Sparkles, Trophy, Info } from "lucide-react";
import { PublicUser } from "../types";

interface RewardsPanelProps {
  token: string;
  currentUser: PublicUser;
  onUpdateUser: (user: PublicUser) => void;
}

interface RewardItem {
  id: string;
  title: string;
  karmaCost: number;
  sponsor: string;
  description: string;
  image?: string;
}

export default function RewardsPanel({ token, currentUser, onUpdateUser }: RewardsPanelProps) {
  const [catalog, setCatalog] = useState<RewardItem[]>([]);
  const [isLoadingCatalog, setIsLoadingCatalog] = useState(false);
  const [isRedeeming, setIsRedeeming] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    const fetchCatalog = async () => {
      setIsLoadingCatalog(true);
      setError(null);
      try {
        const response = await fetch("/api/rewards/catalog");
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Failed to load reward catalog.");
        setCatalog(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setIsLoadingCatalog(false);
      }
    };
    fetchCatalog();
  }, []);

  const handleRedeem = async (rewardId: string, rewardTitle: string) => {
    setError(null);
    setSuccessMessage(null);
    setIsRedeeming(rewardId);

    try {
      const response = await fetch("/api/rewards/redeem", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ rewardId })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Redemption failed.");
      }

      onUpdateUser(data.user);
      setSuccessMessage(`Congratulations! You have successfully redeemed "${rewardTitle}". A municipal voucher has been dispatched to your registered email.`);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsRedeeming(null);
    }
  };

  // Find the highest cost reward to calculate milestone progress
  const maxCost = catalog.length ? Math.max(...catalog.map(r => r.karmaCost)) : 650;
  const progressPercent = Math.min(100, Math.round((currentUser.karma / maxCost) * 100));

  return (
    <div id="rewards-panel-container" className="space-y-6 leading-relaxed">
      <div>
        <h2 className="font-display font-black text-slate-900 text-xl tracking-tight flex items-center gap-2">
          <Trophy className="h-5.5 w-5.5 text-teal-850" />
          Nivaran Civic Rewards Catalog
        </h2>
        <p className="text-slate-500 text-xs mt-1">Redeem your verified civic action Karma points for public transit credits, safety kits, or merchant vouchers.</p>
      </div>

      {error && (
        <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-medium flex gap-2.5">
          <AlertCircle className="h-4.5 w-4.5 shrink-0 text-rose-600 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {successMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-medium flex gap-3 shadow-sm">
          <Check className="h-5 w-5 shrink-0 text-emerald-600 mt-0.5 bg-emerald-100 rounded-full p-0.5" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Karma Status & Progress */}
      <div className="bg-white border border-[#E1E5E1] p-5 rounded-2xl shadow-sm grid grid-cols-1 md:grid-cols-[1.2fr_1.8fr] gap-6 items-center">
        <div className="space-y-1 text-center md:text-left">
          <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wide">Available Civic Karma</span>
          <div className="font-mono text-3xl font-black text-slate-900 flex items-center justify-center md:justify-start gap-1.5">
            <Award className="h-7 w-7 text-teal-850" />
            {currentUser.karma} pts
          </div>
          <p className="text-[11px] text-slate-500 font-semibold">Total Redeemed Lifetime: {currentUser.redeemedKarma || 0} pts</p>
        </div>

        <div className="space-y-2 border-t md:border-t-0 md:border-l border-slate-200 pt-4 md:pt-0 md:pl-6">
          <div className="flex justify-between text-xs font-bold text-slate-700">
            <span>Progress to elite rewards</span>
            <span>{currentUser.karma} / {maxCost} pts</span>
          </div>
          <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200/50">
            <div className="h-full bg-teal-800 rounded-full transition-all duration-500" style={{ width: `${progressPercent}%` }} />
          </div>
          <p className="text-[10px] text-slate-400 font-medium">Verify 3 nearby hazard reports (+10 Karma each) or file high-trust reports (+20 Karma each) to reach your goals faster.</p>
        </div>
      </div>

      {/* Rewards Catalog Grid */}
      <div className="space-y-3">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1">
          <ShoppingBag className="h-4 w-4 text-teal-850" /> Available Goodies
        </h3>

        {isLoadingCatalog ? (
          <div className="p-12 text-center bg-white border border-[#E1E5E1] rounded-2xl flex flex-col items-center justify-center gap-2">
            <Loader2 className="h-7 w-7 animate-spin text-teal-800" />
            <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Syncing reward ledger...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {catalog.map((reward) => {
              const canAfford = currentUser.karma >= reward.karmaCost;
              return (
                <div
                  key={reward.id}
                  id={`reward-${reward.id}`}
                  className={`bg-white border rounded-2xl p-5 shadow-sm flex flex-col justify-between gap-4 transition group ${
                    canAfford ? "border-[#E1E5E1] hover:border-teal-700/50" : "border-slate-200/60 opacity-80"
                  }`}
                >
                  <div className="space-y-2">
                    {reward.image && (
                      <div className="h-36 w-full overflow-hidden rounded-xl bg-slate-50 relative border border-slate-100 mb-1">
                        <img
                          src={reward.image}
                          alt={reward.title}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover group-hover:scale-105 transition duration-500"
                        />
                      </div>
                    )}
                    <div className="flex justify-between items-start gap-2">
                      <span className="text-[10px] font-extrabold text-teal-850 bg-teal-50 border border-teal-150 px-2 py-0.5 rounded uppercase font-mono tracking-wider">
                        {reward.sponsor}
                      </span>
                      <strong className="text-xs font-mono font-black text-slate-900 bg-[#FAF9F5] px-2 py-0.5 rounded border border-[#E1E5E1]">
                        {reward.karmaCost} pts
                      </strong>
                    </div>

                    <h4 className="font-bold text-slate-900 text-sm group-hover:text-teal-800 transition">{reward.title}</h4>
                    <p className="text-xs text-slate-500 font-semibold leading-relaxed">{reward.description}</p>
                  </div>

                  <button
                    onClick={() => handleRedeem(reward.id, reward.title)}
                    disabled={!canAfford || isRedeeming !== null}
                    className={`w-full h-9 rounded-xl text-xs font-extrabold tracking-wide uppercase transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 ${
                      canAfford
                        ? "bg-teal-800 hover:bg-teal-700 text-white shadow-sm"
                        : "bg-slate-100 text-slate-400 border border-slate-200/60 cursor-not-allowed"
                    }`}
                  >
                    {isRedeeming === reward.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <>
                        <Sparkles className="h-3.5 w-3.5" />
                        Redeem voucher
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="rounded-xl bg-[#FAF9F5] p-3 text-[10px] text-slate-500 font-medium flex gap-2 border border-[#E1E5E1]">
        <Info className="h-4 w-4 shrink-0 text-slate-400 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Tax & sponsorship note:</strong> Nivaran civic rewards are fully sponsored by participating neighborhood merchants and public transit organizations. No government taxpayer funds are utilized. Redemption receipts contain verification hashes compatible with auditing protocols.
        </p>
      </div>
    </div>
  );
}
