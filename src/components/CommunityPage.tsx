/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import {
  Users, Sparkles, CheckCircle, HelpCircle, Loader2, Award, ArrowRight,
  ShieldCheck, Flame, Compass, MessageSquare, ListCheck, BookOpen, MapPin,
  Heart, Send, Plus, Search, Filter, MessageCircle
} from "lucide-react";
import { Issue, PublicUser } from "../types";

interface CommunityPageProps {
  token: string;
  onSelectIssue: (id: string) => void;
  currentUser: PublicUser;
}

export interface CommunityPost {
  id: string;
  title: string;
  content: string;
  category: "Announcement" | "Discussion" | "Success Story" | "Q&A" | "Hazard Update";
  author: string;
  authorRole: string;
  ward: string;
  timestamp: string;
  upvotes: number;
  likedByMe?: boolean;
  comments: {
    id: string;
    author: string;
    authorRole: string;
    content: string;
    timestamp: string;
  }[];
}

const INITIAL_POSTS: CommunityPost[] = [
  {
    id: "post-1",
    title: "Successful Pothole Fixing on Mall Road!",
    content: "Shoutout to the Ward Road Maintenance team! I reported the deep crater near the metro pillars on Thursday, and after 8 upvotes from local residents, it was resolved today. Super fast action! Nivaran works!",
    category: "Success Story",
    author: "Ramesh Kumar",
    authorRole: "Citizen",
    ward: "MG Road Ward, Bengaluru",
    timestamp: "2 hours ago",
    upvotes: 42,
    comments: [
      {
        id: "c1",
        author: "Amit Patel",
        authorRole: "Citizen",
        content: "Great to hear! Nivaran is really making a difference in accountability and speed.",
        timestamp: "1 hour ago"
      },
      {
        id: "c2",
        author: "Siddharth Rao",
        authorRole: "Lead Verifier",
        content: "Awesome, I upvoted this on Friday. Glad to see it paid off!",
        timestamp: "45 mins ago"
      }
    ]
  },
  {
    id: "post-2",
    title: "Alert: Water logging near Sector 4 Market after morning rains",
    content: "The service lane near the Sector 4 market is completely flooded due to a clogged storm drain. Avoid two-wheelers taking this route as the water is knee-deep. Already filed a report on Nivaran. Please upvote!",
    category: "Hazard Update",
    author: "Neha Sen",
    authorRole: "Lead Verifier",
    ward: "West Patel Nagar, New Delhi",
    timestamp: "3 hours ago",
    upvotes: 28,
    comments: [
      {
        id: "c3",
        author: "Karan Malhotra",
        authorRole: "Citizen",
        content: "Thanks for the heads up, Neha. Was about to take that lane.",
        timestamp: "2 hours ago"
      }
    ]
  },
  {
    id: "post-3",
    title: "How do we redeem the Municipal e-Library Pass?",
    content: "I just reached 150 Karma points and want to redeem the premium library pass. Will I get an email code, or does it activate automatically? Excited to use it!",
    category: "Q&A",
    author: "Siddharth Verma",
    authorRole: "Citizen",
    ward: "Chanakyapuri Ward, New Delhi",
    timestamp: "5 hours ago",
    upvotes: 12,
    comments: [
      {
        id: "c4",
        author: "Ward Demo Officer",
        authorRole: "Ward Officer",
        content: "Hi Siddharth! You will receive a unique e-voucher code in your Profile under Redemptions. Copy that code and paste it on our Municipal library portal during checkout to unlock access.",
        timestamp: "4 hours ago"
      }
    ]
  },
  {
    id: "post-4",
    title: "Community Tree Planting Drive this Sunday!",
    content: "Under the Green Canopy Initiative, we are planting 50 native shade tree saplings along the Baner-Pashan link road. Citizens who redeemed tree sponsorships are cordially invited to join us! Bring gloves and a bottle.",
    category: "Announcement",
    author: "Ananya Deshmukh",
    authorRole: "Ward Officer",
    ward: "Baner Ward, Pune",
    timestamp: "1 day ago",
    upvotes: 56,
    comments: [
      {
        id: "c5",
        author: "Vijay Deshmukh",
        authorRole: "Lead Verifier",
        content: "Count me in! I redeemed a tree last week. Can't wait to plant my dedication sapling.",
        timestamp: "18 hours ago"
      }
    ]
  },
  {
    id: "post-5",
    title: "Suggestion: Add a recycling category in Nivaran",
    content: "Currently we have Potholes, Water leaks, Garbage, Streetlights, and Drainage. Can we also have a category for 'E-Waste / Recyclables collection points' or 'Hazardous Waste Dump'? It will help map recycling drives.",
    category: "Discussion",
    author: "Karan Johar",
    authorRole: "Citizen",
    ward: "Bandra West Ward, Mumbai",
    timestamp: "1 day ago",
    upvotes: 35,
    comments: [
      {
        id: "c6",
        author: "Meera Krishnan",
        authorRole: "Lead Verifier",
        content: "Excellent idea! E-waste disposal is a major issue in Mumbai.",
        timestamp: "20 hours ago"
      }
    ]
  },
  {
    id: "post-6",
    title: "Kudos to local sanitation team in HSR Layout!",
    content: "The persistent garbage dump at the corner of 14th Main has finally been cleared and a 'No Littering' sign put up. Big thanks to the sanitation contractors and everyone who upvoted my report! Our streets look clean again.",
    category: "Success Story",
    author: "Sandeep Reddy",
    authorRole: "Citizen",
    ward: "HSR Layout Ward, Bengaluru",
    timestamp: "2 days ago",
    upvotes: 49,
    comments: [
      {
        id: "c7",
        author: "Sneha Reddy",
        authorRole: "Citizen",
        content: "Wow! I pass this corner every day and the change is amazing. No more bad smell.",
        timestamp: "1 day ago"
      }
    ]
  },
  {
    id: "post-7",
    title: "Streetlight outage near Community Park - is it safe at night?",
    content: "We have had three non-functional streetlights on Sector B main lane. It gets pitch dark by 7 PM, and women are feeling unsafe walking back from the metro. Let's upvote Report #311-Electricity to expedite!",
    category: "Discussion",
    author: "Priya Nair",
    authorRole: "Citizen",
    ward: "Saket Ward, New Delhi",
    timestamp: "2 days ago",
    upvotes: 61,
    comments: [
      {
        id: "c8",
        author: "Vikram Patel",
        authorRole: "Citizen",
        content: "Absolutely, it's a safety hazard. I have upvoted the report. Hopefully, they replace the bulbs soon.",
        timestamp: "1 day ago"
      }
    ]
  },
  {
    id: "post-8",
    title: "Temporary traffic diversion on Gachibowli flyover tonight",
    content: "Please note that the Gachibowli flyover will be closed for structural maintenance from 11 PM tonight to 5 AM tomorrow. Use the service road below. Expect minor delays and drive safe.",
    category: "Announcement",
    author: "Cyberabad Traffic Police",
    authorRole: "Moderator",
    ward: "Gachibowli Ward, Hyderabad",
    timestamp: "3 days ago",
    upvotes: 74,
    comments: []
  },
  {
    id: "post-9",
    title: "Why does location verification require 3 citizens?",
    content: "Just curious why Nivaran needs three separate resident upvotes/verifications before routing to the official municipal department. Anyone can explain?",
    category: "Q&A",
    author: "Arjun Mehta",
    authorRole: "Citizen",
    ward: "Koregaon Park Ward, Pune",
    timestamp: "3 days ago",
    upvotes: 15,
    comments: [
      {
        id: "c9",
        author: "Ravi Demo Verifier",
        authorRole: "Lead Verifier",
        content: "It prevents spam and false reports. Having 3 independent local upvotes creates community consensus and ensures the ward crew doesn't go on wild goose chases!",
        timestamp: "2 days ago"
      }
    ]
  },
  {
    id: "post-10",
    title: "Water leakage from overhead tank on Gandhi Road",
    content: "Municipal overhead tank is overflowing and gushing water down Gandhi Road. It's wasting thousands of liters of clean drinking water. Reported under water_leak. Let's push this up!",
    category: "Hazard Update",
    author: "Vikram Patel",
    authorRole: "Citizen",
    ward: "Karol Bagh Ward, New Delhi",
    timestamp: "4 days ago",
    upvotes: 33,
    comments: []
  },
  {
    id: "post-11",
    title: "Weekly plastic waste collection drive success",
    content: "We collected over 120 kg of plastic trash from Juhu beach yesterday morning! Thanks to the 25 volunteers who signed up and helped. Let's make this a weekly habit to protect our shores.",
    category: "Success Story",
    author: "Nivaran Eco Club",
    authorRole: "Lead Verifier",
    ward: "Juhu Beach Ward, Mumbai",
    timestamp: "4 days ago",
    upvotes: 52,
    comments: []
  },
  {
    id: "post-12",
    title: "Streetlight fixed in Karol Bagh!",
    content: "The light pole #42 outside the post office has been fixed after 4 days of darkness. Good job, electricity board, and thanks Nivaran community for upvoting!",
    category: "Success Story",
    author: "Aditi Joshi",
    authorRole: "Citizen",
    ward: "Karol Bagh Ward, New Delhi",
    timestamp: "5 days ago",
    upvotes: 21,
    comments: []
  },
  {
    id: "post-13",
    title: "Alert: Loose high voltage wire dangling on 5th cross",
    content: "EXTREME CAUTION: A cable is hanging down from the transformer on 5th Cross near Kothrud bus stand. Already contacted electrical department, but please keep children away.",
    category: "Hazard Update",
    author: "Vijay Deshmukh",
    authorRole: "Lead Verifier",
    ward: "Kothrud Ward, Pune",
    timestamp: "5 days ago",
    upvotes: 89,
    comments: [
      {
        id: "c10",
        author: "Rohan Gupta",
        authorRole: "Citizen",
        content: "This is very dangerous! Upvoting immediately. Hope the BESCOM equivalent acts fast.",
        timestamp: "4 days ago"
      }
    ]
  },
  {
    id: "post-14",
    title: "How to earn more Karma points quickly?",
    content: "What are the best ways to get points? Is it by reporting or by verifying other people's reports? I want to redeem the Marketplace Gift Card.",
    category: "Q&A",
    author: "Sneha Reddy",
    authorRole: "Citizen",
    ward: "Jubilee Hills Ward, Hyderabad",
    timestamp: "6 days ago",
    upvotes: 18,
    comments: [
      {
        id: "c11",
        author: "Kavita Bose",
        authorRole: "Citizen",
        content: "Verifying reported cases gives +3 points and is super easy. Also, when your own reports get resolved, you get a massive +80 points boost! Keep participating.",
        timestamp: "5 days ago"
      }
    ]
  },
  {
    id: "post-15",
    title: "Let's map all water leakage sites in Vasant Kunj",
    content: "Vasant Kunj is facing acute water shortage, yet we see clean water leaking in multiple spots due to faulty valves. Let's do a localized sweep and map all of them on Nivaran this week to conserve water!",
    category: "Discussion",
    author: "Rohan Gupta",
    authorRole: "Citizen",
    ward: "Vasant Kunj Ward, New Delhi",
    timestamp: "1 week ago",
    upvotes: 45,
    comments: []
  }
];

export default function CommunityPage({ token, onSelectIssue, currentUser }: CommunityPageProps) {
  const [summaryData, setSummaryData] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [unverifiedIssues, setUnverifiedIssues] = useState<Issue[]>([]);
  const [isLoadingIssues, setIsLoadingIssues] = useState(false);

  // Sub-tab selection state
  const [activeSubTab, setActiveSubTab] = useState<"bulletins" | "forum">("bulletins");

  // Discussions Board States
  const [posts, setPosts] = useState<CommunityPost[]>(() => {
    const saved = localStorage.getItem("nivaran_community_posts");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return INITIAL_POSTS;
      }
    }
    return INITIAL_POSTS;
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [cityFilter, setCityFilter] = useState<string>("All");

  // Post creation form state
  const [isCreatingPost, setIsCreatingPost] = useState(false);
  const [newPostTitle, setNewPostTitle] = useState("");
  const [newPostContent, setNewPostContent] = useState("");
  const [newPostCategory, setNewPostCategory] = useState<CommunityPost["category"]>("Discussion");
  const [newPostWard, setNewPostWard] = useState("");

  // Comments state
  const [expandedPostId, setExpandedPostId] = useState<string | null>(null);
  const [newCommentText, setNewCommentText] = useState("");

  useEffect(() => {
    localStorage.setItem("nivaran_community_posts", JSON.stringify(posts));
  }, [posts]);

  const fetchCommunitySummary = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/ai/community-summary", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to load community summary.");
      setSummaryData(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchUnverifiedIssues = async () => {
    setIsLoadingIssues(true);
    try {
      const response = await fetch("/api/issues", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await response.json();
      if (response.ok) {
        const unverified = data.filter((issue: Issue) => issue.status === "reported" && issue.verifications < 3);
        setUnverifiedIssues(unverified);
      }
    } catch (err) {
      console.warn("Failed to load issues for community consensus queue.");
    } finally {
      setIsLoadingIssues(false);
    }
  };

  useEffect(() => {
    fetchCommunitySummary();
    fetchUnverifiedIssues();
  }, []);

  // Post Submission Handler
  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostTitle.trim() || !newPostContent.trim()) return;

    const userWard = newPostWard.trim() || "Local Ward";

    const newPost: CommunityPost = {
      id: `custom-post-${Date.now()}`,
      title: newPostTitle,
      content: newPostContent,
      category: newPostCategory,
      author: currentUser?.name || "Anonymous Citizen",
      authorRole: currentUser?.role === "authority" ? "Ward Officer" : "Citizen",
      ward: userWard,
      timestamp: "Just now",
      upvotes: 0,
      comments: []
    };

    setPosts([newPost, ...posts]);
    setNewPostTitle("");
    setNewPostContent("");
    setNewPostWard("");
    setNewPostCategory("Discussion");
    setIsCreatingPost(false);
  };

  // Upvote Post Handler
  const handleUpvotePost = (postId: string) => {
    setPosts(prev => prev.map(post => {
      if (post.id === postId) {
        const liked = !post.likedByMe;
        return {
          ...post,
          upvotes: liked ? post.upvotes + 1 : post.upvotes - 1,
          likedByMe: liked
        };
      }
      return post;
    }));
  };

  // Comment Submission Handler
  const handleAddComment = (postId: string) => {
    if (!newCommentText.trim()) return;

    setPosts(prev => prev.map(post => {
      if (post.id === postId) {
        return {
          ...post,
          comments: [
            ...post.comments,
            {
              id: `c-${Date.now()}`,
              author: currentUser?.name || "Anonymous Citizen",
              authorRole: currentUser?.role === "authority" ? "Ward Officer" : "Citizen",
              content: newCommentText,
              timestamp: "Just now"
            }
          ]
        };
      }
      return post;
    }));

    setNewCommentText("");
  };

  // Filtering Logic
  const filteredPosts = posts.filter(post => {
    const matchesSearch = post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          post.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          post.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          post.ward.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = categoryFilter === "All" || post.category === categoryFilter;
    const matchesCity = cityFilter === "All" || post.ward.toLowerCase().includes(cityFilter.toLowerCase());

    return matchesSearch && matchesCategory && matchesCity;
  });

  return (
    <div id="community-page-container" className="space-y-6 leading-relaxed">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-4">
        <div>
          <h2 className="font-display font-black text-slate-900 text-xl tracking-tight flex items-center gap-2">
            <Users className="h-5.5 w-5.5 text-teal-850" />
            Nivaran Citizen Community Hub
          </h2>
          <p className="text-slate-500 text-xs mt-1">Join municipal missions, upvote reported hazards to confirm civic consensus, and review AI collective impact intelligence.</p>
        </div>
      </div>

      {/* Sub-Tabs Selector */}
      <div className="flex border-b border-[#E1E5E1] gap-1">
        <button
          onClick={() => setActiveSubTab("bulletins")}
          className={`px-4 py-2 text-xs font-extrabold uppercase tracking-wider border-b-2 transition flex items-center gap-2 ${
            activeSubTab === "bulletins"
              ? "border-teal-800 text-teal-850"
              : "border-transparent text-slate-400 hover:text-slate-700"
          }`}
        >
          <Sparkles className="h-4 w-4" />
          AI Bulletins & Missions
        </button>
        <button
          onClick={() => setActiveSubTab("forum")}
          className={`px-4 py-2 text-xs font-extrabold uppercase tracking-wider border-b-2 transition flex items-center gap-2 ${
            activeSubTab === "forum"
              ? "border-teal-800 text-teal-850"
              : "border-transparent text-slate-400 hover:text-slate-700"
          }`}
        >
          <MessageSquare className="h-4 w-4" />
          Neighborhood Discussion Board
          <span className="bg-teal-50 border border-teal-150 text-teal-850 text-[10px] px-1.5 py-0.2 rounded-full font-mono font-black ml-1">
            {posts.length}
          </span>
        </button>
      </div>

      {/* Tab 1: AI Bulletins & Missions */}
      {activeSubTab === "bulletins" && (
        <div className="space-y-6">
          {isLoading ? (
            <div className="p-16 text-center bg-white border border-[#E1E5E1] rounded-2xl flex flex-col items-center justify-center gap-3">
              <Loader2 className="h-8 w-8 animate-spin text-teal-800" />
              <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Gemini orchestrating collective community insights...</p>
            </div>
          ) : error ? (
            <div className="p-6 bg-[#FAF9F5] border border-[#E1E5E1] text-slate-600 rounded-2xl text-xs font-semibold space-y-3">
              <p>Community AI summary temporarily offline: {error}</p>
              <button
                onClick={fetchCommunitySummary}
                className="h-8 px-4 bg-teal-800 hover:bg-teal-700 text-white text-[11px] font-extrabold rounded-lg transition"
              >
                Retry Sync
              </button>
            </div>
          ) : summaryData ? (
            <div className="space-y-6 animate-fade-in">
              {/* Hyperlocal Bulletins */}
              <div className="p-6 bg-white border border-[#E1E5E1] rounded-2xl shadow-sm space-y-4 relative overflow-hidden flex flex-col md:flex-row gap-5 items-start">
                <div className="h-10 w-10 bg-teal-50 border border-teal-150 rounded-xl flex items-center justify-center shrink-0 self-center md:self-start">
                  <Sparkles className="h-5.5 w-5.5 text-teal-800" />
                </div>
                <div className="space-y-2">
                  <span className="text-[9px] font-extrabold tracking-wider bg-teal-50 text-teal-850 px-2 py-0.5 rounded border border-teal-150 font-mono uppercase">Hyperlocal collective intel</span>
                  <h3 className="font-display font-black text-base text-slate-900">Collective Ward Status Brief</h3>
                  <p className="text-slate-700 text-xs leading-relaxed font-semibold">{summaryData.summary}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Resident Missions & Active Tasks */}
                <div className="bg-white border border-[#E1E5E1] p-5 rounded-2xl shadow-sm space-y-4">
                  <h4 className="font-display font-black text-xs uppercase tracking-wide text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-1.5">
                    <Compass className="h-4 w-4 text-teal-800" />
                    Active Coordinated Resident Missions
                  </h4>
                  <ul className="space-y-3">
                    {summaryData.residentMissions?.map((mission: string, idx: number) => (
                      <li key={idx} className="flex gap-2.5 items-start text-xs font-semibold text-slate-800 bg-[#FAF9F5] p-3 rounded-xl border border-[#E1E5E1]/60">
                        <Award className="h-4.5 w-4.5 text-teal-850 shrink-0 mt-0.5" />
                        <span className="leading-relaxed">{mission}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Emerging Clusters */}
                <div className="bg-white border border-[#E1E5E1] p-5 rounded-2xl shadow-sm space-y-4">
                  <h4 className="font-display font-black text-xs uppercase tracking-wide text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-1.5">
                    <Flame className="h-4 w-4 text-teal-800" />
                    Emerging Clustered Hazard Risks
                  </h4>
                  <ul className="space-y-2.5">
                    {summaryData.emergingClusters?.map((cluster: string, idx: number) => (
                      <li key={idx} className="flex gap-2.5 items-start text-xs font-semibold text-slate-700">
                        <span className="h-5 w-5 bg-amber-50 border border-amber-200 text-amber-900 rounded font-mono text-[10px] font-bold flex items-center justify-center shrink-0">{idx + 1}</span>
                        <span className="leading-relaxed">{cluster}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Verification & Consensus Needs */}
                <div className="bg-white border border-[#E1E5E1] p-5 rounded-2xl shadow-sm space-y-4">
                  <h4 className="font-display font-black text-xs uppercase tracking-wide text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-1.5">
                    <ListCheck className="h-4 w-4 text-teal-800" />
                    Consensus Verification Priorities
                  </h4>
                  <ul className="space-y-2.5">
                    {summaryData.verificationNeeds?.map((need: string, idx: number) => (
                      <li key={idx} className="flex gap-2.5 items-start text-xs font-semibold text-slate-700">
                        <HelpCircle className="h-4.5 w-4.5 text-slate-400 shrink-0 mt-0.5" />
                        <span className="leading-relaxed">{need}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* What Residents Can Do / Local Action */}
                <div className="bg-white border border-[#E1E5E1] p-5 rounded-2xl shadow-sm space-y-4">
                  <h4 className="font-display font-black text-xs uppercase tracking-wide text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-1.5">
                    <BookOpen className="h-4 w-4 text-teal-800" />
                    Hazard Prevention Guide
                  </h4>
                  <ul className="space-y-2.5">
                    {summaryData.whatResidentsCanDo?.map((item: string, idx: number) => (
                      <li key={idx} className="flex gap-2.5 items-start text-xs font-semibold text-slate-700">
                        <CheckCircle className="h-4.5 w-4.5 text-teal-850 shrink-0 mt-0.5" />
                        <span className="leading-relaxed">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-8 text-center text-slate-400 bg-white border border-[#E1E5E1] rounded-2xl">
              <Compass className="h-8 w-8 mx-auto mb-2 text-slate-300 animate-pulse" />
              <p className="text-xs font-semibold">Ready to compile community action plans.</p>
            </div>
          )}

          {/* Active Unverified Issues Queue */}
          <div className="border border-[#E1E5E1] rounded-2xl overflow-hidden bg-white shadow-sm space-y-0.5">
            <div className="bg-[#FAF9F5] px-6 py-4 border-b border-[#E1E5E1] flex justify-between items-center">
              <div>
                <h3 className="font-display font-black text-slate-900 text-xs uppercase tracking-wide flex items-center gap-2">
                  <HelpCircle className="h-4 w-4 text-teal-850" />
                  Consensus Needed: Citizen Verification Queue
                </h3>
                <p className="text-slate-500 text-[10px] font-semibold mt-0.5">Upvote these cases to complete the 3-resident consensus verification protocol.</p>
              </div>
              <span className="text-[9px] text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full font-extrabold uppercase tracking-wider font-mono">Verify for +3 pts</span>
            </div>

            <div className="divide-y divide-slate-100">
              {isLoadingIssues ? (
                <div className="p-8 text-center flex flex-col items-center justify-center gap-2">
                  <Loader2 className="h-6 w-6 animate-spin text-teal-800" />
                  <p className="text-[11px] text-slate-400 font-extrabold uppercase tracking-wide">Syncing consensus queue...</p>
                </div>
              ) : unverifiedIssues.length > 0 ? (
                unverifiedIssues.map((issue) => (
                  <div
                    key={issue.id}
                    onClick={() => onSelectIssue(issue.id)}
                    className="px-6 py-4 hover:bg-[#FAF9F5] transition flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer group"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-amber-50 text-amber-800 border border-amber-150 uppercase tracking-wider">
                          {issue.category.replace("_", " ")}
                        </span>
                        <span className="text-[9px] font-bold text-slate-400 font-mono">Coordinates: {issue.location.lat.toFixed(4)}, {issue.location.lng.toFixed(4)}</span>
                      </div>
                      <h4 className="font-bold text-slate-850 group-hover:text-teal-800 transition text-sm truncate">{issue.title}</h4>
                      <p className="text-[11px] font-semibold text-slate-500 truncate flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-slate-400" /> {issue.location.address}
                      </p>
                    </div>

                    <div className="flex items-center gap-5 shrink-0 justify-between sm:justify-start">
                      <div className="text-right">
                        <span className="block text-[10px] text-slate-400 font-extrabold uppercase tracking-wide">Votes cast</span>
                        <strong className="block text-slate-850 font-mono text-xs">{issue.verifications} / 3 upvotes</strong>
                      </div>
                      <div className="h-8 w-8 bg-slate-50 group-hover:bg-teal-800 group-hover:text-white transition rounded-xl flex items-center justify-center text-slate-400">
                        <ArrowRight className="h-4 w-4" />
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center text-slate-450">
                  <CheckCircle className="h-7 w-7 mx-auto mb-2 text-emerald-500" />
                  <p className="text-xs font-extrabold">All reported cases are fully verified by the community!</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">Report new hazards to start new verifications.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Neighborhood Discussion Board */}
      {activeSubTab === "forum" && (
        <div className="space-y-6 animate-fade-in">
          {/* Search, Filter, & Create Controls */}
          <div className="bg-white border border-[#E1E5E1] p-4 rounded-2xl shadow-sm flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1">
              {/* Search */}
              <div className="relative flex-1">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search discussions, wards, authors..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-[#E1E5E1] rounded-xl text-xs font-semibold focus:outline-none focus:border-teal-800 transition"
                />
              </div>

              {/* Category Filter */}
              <div className="flex items-center gap-2 shrink-0">
                <Filter className="h-3.5 w-3.5 text-slate-400" />
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="px-3 py-2 bg-slate-50 border border-[#E1E5E1] rounded-xl text-xs font-semibold focus:outline-none focus:border-teal-800 transition"
                >
                  <option value="All">All Categories</option>
                  <option value="Discussion">Discussions</option>
                  <option value="Success Story">Success Stories</option>
                  <option value="Hazard Update">Hazard Updates</option>
                  <option value="Announcement">Announcements</option>
                  <option value="Q&A">Q&A</option>
                </select>
              </div>

              {/* City Filter */}
              <div>
                <select
                  value={cityFilter}
                  onChange={(e) => setCityFilter(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-[#E1E5E1] rounded-xl text-xs font-semibold focus:outline-none focus:border-teal-800 transition"
                >
                  <option value="All">All Cities</option>
                  <option value="New Delhi">New Delhi</option>
                  <option value="Mumbai">Mumbai</option>
                  <option value="Bengaluru">Bengaluru</option>
                  <option value="Hyderabad">Hyderabad</option>
                  <option value="Pune">Pune</option>
                </select>
              </div>
            </div>

            {/* Create Post Trigger */}
            <button
              onClick={() => setIsCreatingPost(!isCreatingPost)}
              className="h-9 px-4 bg-teal-800 hover:bg-teal-700 text-white text-[11px] font-extrabold rounded-xl transition flex items-center justify-center gap-1.5 shrink-0"
            >
              <Plus className="h-4 w-4" />
              Share Bulletin
            </button>
          </div>

          {/* Collapsible Create Post Form */}
          {isCreatingPost && (
            <form
              onSubmit={handleCreatePost}
              className="bg-[#FAF9F5] border-2 border-dashed border-[#E1E5E1] p-5 rounded-2xl shadow-sm space-y-4 animate-fade-in"
            >
              <h3 className="font-display font-black text-slate-900 text-sm">Write a New Neighborhood Bulletin</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-[10px] font-extrabold uppercase tracking-wide text-slate-500 mb-1">Post Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="Describe the main topic (e.g. Streetlight fixed on Lane 3)"
                    value={newPostTitle}
                    onChange={(e) => setNewPostTitle(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-[#E1E5E1] rounded-xl text-xs font-semibold focus:outline-none focus:border-teal-800 transition"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wide text-slate-500 mb-1">Category *</label>
                  <select
                    value={newPostCategory}
                    onChange={(e) => setNewPostCategory(e.target.value as CommunityPost["category"])}
                    className="w-full px-3 py-2 bg-white border border-[#E1E5E1] rounded-xl text-xs font-semibold focus:outline-none focus:border-teal-800 transition"
                  >
                    <option value="Discussion">Discussion</option>
                    <option value="Success Story">Success Story</option>
                    <option value="Hazard Update">Hazard Update</option>
                    <option value="Announcement">Announcement</option>
                    <option value="Q&A">Q&A</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-1">
                  <label className="block text-[10px] font-extrabold uppercase tracking-wide text-slate-500 mb-1">Ward / Location *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Bandra West, Mumbai"
                    value={newPostWard}
                    onChange={(e) => setNewPostWard(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-[#E1E5E1] rounded-xl text-xs font-semibold focus:outline-none focus:border-teal-800 transition"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-[10px] font-extrabold uppercase tracking-wide text-slate-500 mb-1">Details / Description *</label>
                  <textarea
                    required
                    rows={3}
                    placeholder="Share what's happening. Be descriptive, respectful, and helpful to other residents."
                    value={newPostContent}
                    onChange={(e) => setNewPostContent(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-[#E1E5E1] rounded-xl text-xs font-semibold focus:outline-none focus:border-teal-800 transition"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreatingPost(false)}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-extrabold rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-teal-800 hover:bg-teal-700 text-white text-xs font-extrabold rounded-xl transition shadow-sm"
                >
                  Publish Post
                </button>
              </div>
            </form>
          )}

          {/* Posts List */}
          <div className="space-y-4">
            {filteredPosts.length > 0 ? (
              filteredPosts.map((post) => {
                const isExpanded = expandedPostId === post.id;

                // Category badge colors mapping
                const badgeStyle = {
                  "Success Story": "bg-emerald-50 text-emerald-800 border-emerald-150",
                  "Hazard Update": "bg-rose-50 text-rose-800 border-rose-150",
                  "Announcement": "bg-sky-50 text-sky-800 border-sky-150",
                  "Discussion": "bg-indigo-50 text-indigo-800 border-indigo-150",
                  "Q&A": "bg-amber-50 text-amber-800 border-amber-150"
                }[post.category] || "bg-slate-50 text-slate-800 border-slate-150";

                return (
                  <div
                    key={post.id}
                    className="bg-white border border-[#E1E5E1] rounded-2xl p-5 shadow-sm space-y-4 transition hover:border-[#D1D5D1]"
                  >
                    {/* Post Meta Header */}
                    <div className="flex justify-between items-start flex-wrap gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="h-8 w-8 bg-teal-50 border border-teal-150 rounded-xl flex items-center justify-center font-bold text-teal-800 text-xs uppercase font-mono shadow-inner shrink-0">
                          {post.author[0]}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-bold text-xs text-slate-850">{post.author}</span>
                            <span className="text-[9px] font-extrabold px-1.5 py-0.2 rounded bg-slate-50 border border-slate-200 text-slate-500 uppercase font-mono">
                              {post.authorRole}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-400 mt-0.5">
                            <MapPin className="h-3 w-3 text-slate-300" />
                            <span>{post.ward}</span>
                            <span className="text-slate-300">•</span>
                            <span>{post.timestamp}</span>
                          </div>
                        </div>
                      </div>

                      {/* Category Badge */}
                      <span className={`text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded border ${badgeStyle} font-mono`}>
                        {post.category}
                      </span>
                    </div>

                    {/* Post Content */}
                    <div className="space-y-1.5 pl-0 md:pl-10.5">
                      <h3 className="font-display font-black text-slate-900 text-sm md:text-base tracking-tight">
                        {post.title}
                      </h3>
                      <p className="text-slate-600 text-xs md:text-sm font-semibold leading-relaxed whitespace-pre-line">
                        {post.content}
                      </p>
                    </div>

                    {/* Post Interaction Footer */}
                    <div className="flex items-center gap-4 pl-0 md:pl-10.5 pt-2 border-t border-slate-50">
                      {/* Upvote Button */}
                      <button
                        onClick={() => handleUpvotePost(post.id)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                          post.likedByMe
                            ? "bg-rose-50 border border-rose-200 text-rose-600 shadow-sm"
                            : "bg-slate-50 hover:bg-slate-100 border border-slate-100 text-slate-500"
                        }`}
                      >
                        <Heart className={`h-4 w-4 transition duration-300 ${post.likedByMe ? "fill-rose-500 text-rose-500 scale-110" : "text-slate-400"}`} />
                        <span>{post.upvotes}</span>
                      </button>

                      {/* Comments Toggle Button */}
                      <button
                        onClick={() => setExpandedPostId(isExpanded ? null : post.id)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition border ${
                          isExpanded
                            ? "bg-teal-50 border-teal-200 text-teal-850"
                            : "bg-slate-50 hover:bg-slate-100 border-slate-100 text-slate-500"
                        }`}
                      >
                        <MessageCircle className="h-4 w-4" />
                        <span>{post.comments.length} Comments</span>
                      </button>
                    </div>

                    {/* Comments Drawer / Section */}
                    {isExpanded && (
                      <div className="pl-0 md:pl-10.5 pt-4 space-y-4 border-t border-slate-100 animate-fade-in bg-slate-50/50 p-4 rounded-xl mt-2">
                        <h4 className="font-display font-black text-slate-900 text-xs uppercase tracking-wide">Discussion & Replies</h4>
                        
                        {/* Comments List */}
                        {post.comments.length > 0 ? (
                          <div className="space-y-3.5 max-h-72 overflow-y-auto pr-1">
                            {post.comments.map((comment) => (
                              <div key={comment.id} className="flex gap-2.5 items-start">
                                <div className="h-6 w-6 bg-teal-100 border border-teal-200 rounded-lg flex items-center justify-center font-bold text-teal-800 text-[10px] uppercase font-mono shrink-0 mt-0.5">
                                  {comment.author[0]}
                                </div>
                                <div className="space-y-1 bg-white p-3 rounded-2xl border border-slate-100 flex-1">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className="font-extrabold text-[11px] text-slate-850">{comment.author}</span>
                                    <span className="text-[8px] font-extrabold px-1 rounded bg-slate-50 border border-slate-200 text-slate-400 font-mono uppercase">
                                      {comment.authorRole}
                                    </span>
                                    <span className="text-[9px] font-semibold text-slate-400 ml-auto">{comment.timestamp}</span>
                                  </div>
                                  <p className="text-slate-600 text-xs font-semibold leading-relaxed">
                                    {comment.content}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-[11px] font-semibold text-slate-400 italic">No comments posted yet. Start the discussion!</p>
                        )}

                        {/* Add Comment Input */}
                        <div className="flex gap-2 pt-2">
                          <input
                            type="text"
                            placeholder="Write a supportive reply or ask a follow-up..."
                            value={newCommentText}
                            onChange={(e) => setNewCommentText(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                handleAddComment(post.id);
                              }
                            }}
                            className="flex-1 px-3 py-2 bg-white border border-[#E1E5E1] rounded-xl text-xs font-semibold focus:outline-none focus:border-teal-800 transition"
                          />
                          <button
                            onClick={() => handleAddComment(post.id)}
                            className="h-8.5 w-8.5 bg-teal-800 hover:bg-teal-700 text-white rounded-xl flex items-center justify-center transition shrink-0"
                          >
                            <Send className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="p-12 text-center bg-white border border-[#E1E5E1] rounded-2xl">
                <MessageSquare className="h-8 w-8 mx-auto mb-2 text-slate-300 animate-pulse" />
                <p className="text-xs font-bold text-slate-500">No matching discussion bulletins found.</p>
                <p className="text-[11px] text-slate-400 mt-1">Try modifying your filters or publish the first post!</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
