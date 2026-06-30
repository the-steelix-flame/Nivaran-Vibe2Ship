/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  X, Check, AlertTriangle, ArrowUp, MessageSquare, Clock, MapPin, Building,
  ShieldCheck, Sparkles, Send, Loader2, Download, Image, Play, Flame, ClipboardList
} from "lucide-react";
import { Issue, PublicUser, Status, CommentData, TimelineEvent } from "../types";

interface IssueDetailProps {
  token: string;
  issue: Issue;
  currentUser: PublicUser;
  onClose: () => void;
  onUpdateIssue: (updated: Issue) => void;
}

export default function IssueDetail({ token, issue, currentUser, onClose, onUpdateIssue }: IssueDetailProps) {
  const [commentText, setCommentText] = useState("");
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [isUpvoting, setIsUpvoting] = useState(false);
  const [isStatusUpdating, setIsStatusUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Authority Resolution Flow
  const [afterImage, setAfterImage] = useState<string | null>(null);
  const [isResolving, setIsResolving] = useState(false);
  const [resolutionDetails, setResolutionDetails] = useState<any | null>(null);

  // Export Modal State
  const [showExportModal, setShowExportModal] = useState(false);

  const authHeaders = {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${token}`
  };

  const handleUpvote = async () => {
    setError(null);
    setIsUpvoting(true);
    try {
      const response = await fetch(`/api/issues/${issue.id}/verify`, {
        method: "POST",
        headers: authHeaders
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Upvote failed.");
      onUpdateIssue(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsUpvoting(false);
    }
  };

  const handleStatusChange = async (newStatus: Status) => {
    setError(null);
    setIsStatusUpdating(true);
    try {
      const response = await fetch(`/api/issues/${issue.id}/status`, {
        method: "PATCH",
        headers: authHeaders,
        body: JSON.stringify({ status: newStatus })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Status update failed.");
      onUpdateIssue(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsStatusUpdating(false);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setError(null);
    setIsSubmittingComment(true);
    try {
      const response = await fetch(`/api/issues/${issue.id}/comment`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({ text: commentText })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Comment submission failed.");
      onUpdateIssue(data);
      setCommentText("");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const handleAfterImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setAfterImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleResolve = async () => {
    if (!afterImage) return;
    setError(null);
    setIsResolving(true);
    try {
      const response = await fetch(`/api/issues/${issue.id}/resolve`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({ afterImage })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Resolution failed.");
      setResolutionDetails(data.comparison);
      onUpdateIssue(data.issue);
      setAfterImage(null);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsResolving(false);
    }
  };

  const hasUpvoted = issue.verificationUsers.includes(currentUser.id);
  const isReporter = issue.reporterId === currentUser.id;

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

  // Convert issue to single Open311 service payload
  const open311Payload = {
    service_request_id: issue.id,
    status: issue.status === "resolved" ? "closed" : "open",
    status_notes: issue.authorityBrief || "Awaiting dispatch notes",
    service_name: issue.category.toUpperCase(),
    service_code: issue.open311ServiceCode,
    description: issue.description,
    agency_responsible: issue.department,
    service_notice: `SLA commitment target: ${issue.slaHours} hours`,
    requested_datetime: issue.createdAt,
    updated_datetime: issue.updatedAt,
    address: issue.location.address,
    lat: issue.location.lat,
    long: issue.location.lng,
    verify_score: issue.verifications,
    priority: issue.severity.toUpperCase(),
    media_url: issue.image || null,
    location_confidence: issue.locationTrust?.confidence || "site_confirmed"
  };

  return (
    <div id={`issue-detail-${issue.id}`} className="bg-white rounded-2xl border border-[#E1E5E1] p-6 shadow-sm flex flex-col gap-6 relative leading-relaxed">
      {/* Top Header Row */}
      <div className="flex justify-between items-start gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider border ${getStatusColor(issue.status)}`}>
              {issue.status.replace("_", " ")}
            </span>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-teal-50 text-teal-800 border border-teal-150 uppercase tracking-wider">
              {issue.category.replace("_", " ")}
            </span>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-50 text-rose-800 border border-rose-150 uppercase tracking-wider gap-1">
              <Flame className="h-3 w-3" />
              {issue.severity}
            </span>
          </div>
          <h2 className="font-display font-black text-slate-900 text-xl tracking-tight mt-1">{issue.title}</h2>
          <div className="flex flex-wrap gap-4 text-xs font-semibold text-slate-500 mt-1">
            <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {issue.location.address}</span>
            <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> Filed {new Date(issue.createdAt).toLocaleString()}</span>
            <span className="flex items-center gap-1"><Building className="h-3.5 w-3.5" /> Ward: {issue.location.ward}</span>
          </div>
        </div>
        <button
          onClick={onClose}
          className="h-10 w-10 border border-slate-200 hover:bg-slate-100 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-700 transition cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {error && (
        <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-medium flex gap-2.5">
          <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Grid Layout: Main info (left) & Timeline/Comments (right) */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-8">
        
        {/* Left Column */}
        <div className="space-y-6">
          {/* Photos/Videos */}
          <div className="space-y-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">Hazard Evidence</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Before image */}
              <div className="border border-[#E1E5E1] rounded-xl overflow-hidden bg-slate-950 aspect-video flex flex-col justify-between relative shadow-sm">
                {issue.mediaKind === "video" ? (
                  <video src={issue.image} controls className="w-full h-full object-contain max-h-[160px]" />
                ) : (
                  <img src={issue.image} alt="Before repair" className="w-full h-full object-cover max-h-[160px]" referrerPolicy="no-referrer" />
                )}
                <div className="absolute top-2 left-2 px-2 py-0.5 bg-black/70 text-white rounded font-mono text-[9px] uppercase tracking-wider">Before repair</div>
              </div>

              {/* After image */}
              {issue.afterImage ? (
                <div className="border border-[#E1E5E1] rounded-xl overflow-hidden bg-slate-950 aspect-video flex flex-col justify-between relative shadow-sm">
                  <img src={issue.afterImage} alt="After repair" className="w-full h-full object-cover max-h-[160px]" referrerPolicy="no-referrer" />
                  <div className="absolute top-2 left-2 px-2 py-0.5 bg-emerald-700 text-white rounded font-mono text-[9px] uppercase tracking-wider">Resolved state</div>
                </div>
              ) : currentUser.role === "authority" ? (
                <div className="border-2 border-dashed border-[#E1E5E1] hover:border-teal-700/50 hover:bg-teal-50/5 rounded-xl aspect-video flex flex-col items-center justify-center p-4 text-center cursor-pointer relative shadow-sm transition">
                  <label className="flex flex-col items-center justify-center gap-1 cursor-pointer w-full h-full">
                    <Image className="h-6 w-6 text-slate-400" />
                    <span className="text-xs font-bold text-slate-700">Upload After Photo</span>
                    <span className="text-[10px] text-slate-500">Compare with Gemini before/after</span>
                    <input type="file" accept="image/*" onChange={handleAfterImageUpload} className="hidden" />
                  </label>
                  {afterImage && (
                    <div className="absolute inset-0 bg-slate-950 rounded-xl overflow-hidden flex flex-col justify-between">
                      <img src={afterImage} alt="After preview" className="w-full h-full object-cover max-h-[130px]" referrerPolicy="no-referrer" />
                      <div className="p-2 flex gap-2 justify-end bg-black/80">
                        <button onClick={() => setAfterImage(null)} className="px-2 py-1 bg-slate-800 text-white text-[10px] rounded font-bold">Clear</button>
                        <button onClick={handleResolve} disabled={isResolving} className="px-2.5 py-1 bg-teal-800 text-white text-[10px] rounded font-bold flex items-center gap-1">
                          {isResolving ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />} Complete
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="border border-slate-100 rounded-xl bg-slate-50/50 aspect-video flex flex-col items-center justify-center p-4 text-center text-slate-400">
                  <Clock className="h-6 w-6 mb-1" />
                  <span className="text-xs font-semibold">Resolution pending</span>
                  <span className="text-[10px] mt-0.5">Authority resolution evidence will show here</span>
                </div>
              )}
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">Citizen Description</h3>
            <p className="text-slate-850 text-xs leading-relaxed bg-[#FAF9F5] p-3.5 rounded-xl border border-[#E1E5E1]/60">
              {issue.description || "No description provided."}
            </p>
          </div>

          {/* Clustered Evidence Gallery */}
          {issue.evidenceGallery && issue.evidenceGallery.length > 1 && (
            <div className="space-y-2">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Image className="h-3.5 w-3.5" />
                Deduplicated Evidence Gallery ({issue.evidenceGallery.length} items merged)
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {issue.evidenceGallery.map((item, idx) => (
                  <div key={item.id} className="border border-slate-200 rounded-lg overflow-hidden bg-slate-50 relative group aspect-video">
                    {item.mediaKind === "video" ? (
                      <div className="w-full h-full flex items-center justify-center bg-slate-900 text-white">
                        <Play className="h-5 w-5 opacity-70" />
                      </div>
                    ) : (
                      <img src={item.image} alt="evidence" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    )}
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity p-2 text-[9px] text-white flex flex-col justify-between">
                      <p className="font-bold truncate">By: {item.uploadedBy}</p>
                      <p>Dist: {item.distanceMetersFromPrimary}m</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* AI Civic Operations Plan */}
          {issue.agenticTrace && (
            <div className="p-4 bg-slate-950 text-white rounded-xl space-y-4 border border-slate-800 relative overflow-hidden shadow-md">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(20,184,166,0.1),transparent)]" />
              
              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-emerald-400" />
                  <h4 className="font-display font-black text-xs uppercase tracking-wide">AI Civic Operations Plan</h4>
                </div>
                <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded font-mono text-[10px] font-bold">
                  Evidence confidence: {issue.agenticTrace.evidenceConfidence || 94}%
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="space-y-3">
                  {issue.agenticTrace.intakeChecks && (
                    <div>
                      <span className="block text-[10px] text-slate-400 font-extrabold uppercase tracking-wide mb-1">Intake Compliance Check</span>
                      <ul className="list-none pl-0 space-y-1.5 text-[11px] text-slate-300">
                        {issue.agenticTrace.intakeChecks.map((check, idx) => (
                          <li key={idx} className="flex gap-1.5 items-center">
                            <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                            <span>{check}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {issue.agenticTrace.recommendedNextActions && (
                    <div>
                      <span className="block text-[10px] text-slate-400 font-extrabold uppercase tracking-wide mb-1">Recommended Sequence</span>
                      <ul className="list-none pl-0 space-y-1.5 text-[11px] text-slate-300">
                        {issue.agenticTrace.recommendedNextActions.map((action, idx) => (
                          <li key={idx} className="flex gap-1.5 items-center">
                            <span className="h-4 w-4 rounded bg-slate-800 flex items-center justify-center font-mono text-[9px] font-bold text-slate-400">{idx + 1}</span>
                            <span>{action}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <div className="space-y-3 border-t sm:border-t-0 sm:border-l border-slate-800 sm:pl-4">
                  {issue.agenticTrace.residentSafetyMessage && (
                    <div>
                      <span className="block text-[10px] text-slate-400 font-extrabold uppercase tracking-wide mb-0.5">Resident Safety Broadcast</span>
                      <p className="text-[11px] text-amber-200 bg-amber-500/5 p-2 rounded border border-amber-500/10 leading-normal">{issue.agenticTrace.residentSafetyMessage}</p>
                    </div>
                  )}

                  {issue.agenticTrace.fieldCrewInstruction && (
                    <div>
                      <span className="block text-[10px] text-slate-400 font-extrabold uppercase tracking-wide mb-0.5">Field Crew Dispatch Instruction</span>
                      <p className="text-[11px] text-emerald-200 bg-emerald-500/5 p-2 rounded border border-emerald-500/10 leading-normal font-mono">{issue.agenticTrace.fieldCrewInstruction}</p>
                    </div>
                  )}

                  {issue.agenticTrace.escalationPath && (
                    <div>
                      <span className="block text-[10px] text-slate-400 font-extrabold uppercase tracking-wide mb-0.5">Escalation path</span>
                      <p className="text-[11px] text-slate-300 italic">{issue.agenticTrace.escalationPath}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Upvotes, Authority controls, Timeline & Comments */}
        <div className="space-y-6">
          {/* Action Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              onClick={handleUpvote}
              disabled={isUpvoting || isReporter || hasUpvoted}
              className={`h-11 rounded-xl flex items-center justify-center gap-2 text-xs font-extrabold border transition-all cursor-pointer ${
                hasUpvoted
                  ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                  : isReporter
                  ? "bg-slate-50 text-slate-400 border-slate-200 cursor-not-allowed"
                  : "bg-white text-slate-800 border-[#E1E5E1] hover:bg-slate-100"
              }`}
            >
              <ArrowUp className="h-4 w-4" />
              {hasUpvoted ? `Verified (${issue.verifications})` : `Upvote Report (${issue.verifications})`}
            </button>

            {currentUser.role === "authority" && (
              <button
                onClick={() => setShowExportModal(true)}
                className="h-11 bg-white border border-[#E1E5E1] hover:bg-slate-100 text-slate-800 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm"
              >
                <Download className="h-4 w-4" />
                Export Open311
              </button>
            )}
          </div>

          {/* Authority Only Workflow Area */}
          {currentUser.role === "authority" && (
            <div className="p-4 bg-teal-50/10 border border-teal-100 rounded-xl space-y-3">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-teal-800 flex items-center gap-1.5">
                <Building className="h-4 w-4 text-teal-700" />
                Authority Actions & Dispatch Controls
              </span>
              
              <div className="space-y-2 text-xs">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-500 mb-1">Service SLA target</label>
                  <p className="font-mono font-bold text-slate-800 bg-[#FAF9F5] p-2 rounded border border-[#E1E5E1]">
                    {issue.slaHours} hours (Open311: {issue.open311ServiceCode})
                  </p>
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-500 mb-1">Set work-order status</label>
                  <select
                    disabled={isStatusUpdating}
                    value={issue.status}
                    onChange={(e) => handleStatusChange(e.target.value as Status)}
                    className="w-full h-10 px-3 bg-white border border-[#E1E5E1] rounded-lg font-bold text-slate-800 focus:outline-none"
                  >
                    <option value="reported">Reported (Consensus draft)</option>
                    <option value="verified">Verified (Confirmed hazard)</option>
                    <option value="routed">Routed (Dispatch scheduled)</option>
                    <option value="in_progress">In Progress (Field crew assigned)</option>
                    <option value="resolved">Resolved (Complete)</option>
                    <option value="duplicate">Duplicate (De-duped)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Timeline & Progress */}
          <div className="space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1"><Clock className="h-4 w-4" /> Work Order Timeline</h3>
            <div className="border-l-2 border-slate-200 ml-2.5 pl-4 space-y-4">
              {issue.timeline.map((event, idx) => (
                <div key={idx} className="relative text-xs">
                  {/* Dot */}
                  <span className="absolute -left-[23px] top-1.5 h-2.5 w-2.5 bg-teal-700 border-2 border-white rounded-full"></span>
                  <p className="font-extrabold text-slate-900">{event.title}</p>
                  <p className="text-slate-500 font-medium text-[11px] leading-relaxed">{event.description}</p>
                  <span className="text-[10px] text-slate-400 font-mono">{new Date(event.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} • {event.actor}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Comments & Context */}
          <div className="space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1.5"><MessageSquare className="h-4 w-4" /> Discussion & Context</h3>
            
            <div className="space-y-2 max-h-[220px] overflow-y-auto pr-2">
              {issue.comments && issue.comments.length > 0 ? (
                issue.comments.map((comment) => (
                  <div key={comment.id} className={`p-3 rounded-xl text-xs font-medium border ${comment.isAuthority ? "bg-teal-50/15 border-teal-100 text-slate-900" : "bg-slate-50 border-slate-100 text-slate-800"}`}>
                    <div className="flex justify-between items-center mb-1 text-[10px] font-extrabold uppercase tracking-wide">
                      <span className={comment.isAuthority ? "text-teal-900" : "text-slate-500"}>
                        {comment.user} {comment.isAuthority && "• Official Representative"}
                      </span>
                      <span className="text-slate-400 font-mono">{new Date(comment.timestamp).toLocaleDateString()}</span>
                    </div>
                    <p className="leading-normal">{comment.text}</p>
                  </div>
                ))
              ) : (
                <p className="text-slate-500 text-xs py-2 italic">No comments posted yet.</p>
              )}
            </div>

            <form onSubmit={handleAddComment} className="flex gap-2">
              <input
                type="text"
                required
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Add local context or official update..."
                className="flex-grow h-10 px-3 bg-white border border-[#E1E5E1] rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700 text-slate-900"
              />
              <button
                type="submit"
                disabled={isSubmittingComment}
                className="h-10 w-10 bg-teal-800 hover:bg-teal-700 text-white rounded-xl flex items-center justify-center cursor-pointer transition disabled:opacity-50"
              >
                {isSubmittingComment ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Export Payload Modal */}
      {showExportModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 space-y-4 shadow-xl">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="font-display font-black text-slate-900 text-base flex items-center gap-2">
                <Building className="h-5 w-5 text-teal-850" />
                Open311 GeoReport v2 Service Request Payload
              </h3>
              <button onClick={() => setShowExportModal(false)} className="text-slate-400 hover:text-slate-650 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-xs text-slate-500">This JSON formatted work profile can be directly integrated into municipal CRM databases via the Open311 open API standard.</p>
            <pre className="p-4 bg-slate-950 text-emerald-400 rounded-xl text-[10px] font-mono overflow-auto max-h-[350px]">
              {JSON.stringify(open311Payload, null, 2)}
            </pre>
            <div className="flex justify-end">
              <button
                onClick={() => setShowExportModal(false)}
                className="h-9 px-4 bg-slate-150 hover:bg-slate-200 text-slate-800 text-xs font-extrabold rounded-lg transition-all cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
