/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type IssueType = 'pothole' | 'water_leak' | 'garbage' | 'streetlight' | 'drainage' | 'road_damage' | 'other';
export type Severity = 'low' | 'medium' | 'high' | 'critical';
export type Status = 'reported' | 'verified' | 'routed' | 'in_progress' | 'resolved' | 'duplicate';
export type UserRole = 'citizen' | 'authority';

export interface LocationData {
  lat: number;
  lng: number;
  address: string;
  ward: string;
}

export interface ImageGeoData {
  lat: number;
  lng: number;
  capturedAt?: string;
}

export type EvidenceSource = 'file_upload' | 'camera_capture';
export type LocationSource = 'image_exif' | 'browser_gps' | 'map_click' | 'camera_capture';
export type EvidenceMediaKind = 'image' | 'video';

export interface EvidenceImage {
  id: string;
  image: string;
  mediaKind?: EvidenceMediaKind;
  mimeType?: string;
  uploadedBy: string;
  uploaderId: string;
  uploadedAt: string;
  location: LocationData;
  source: EvidenceSource;
  locationSource: LocationSource;
  exifGps?: ImageGeoData;
  distanceMetersFromPrimary: number;
  aiCaption?: string;
}

export interface LocationTrust {
  method: LocationSource;
  hasImageGps: boolean;
  distanceBetweenClaimAndImageMeters?: number;
  confidence: 'verified' | 'site_confirmed' | 'needs_review';
}

export interface AgenticTrace {
  intakeChecks: string[];
  mergeDecision?: string;
  evidenceConfidence?: number;
  civicRiskScore?: number;
  recommendedNextActions?: string[];
  residentSafetyMessage?: string;
  fieldCrewInstruction?: string;
  escalationPath?: string;
  duplicateRisk?: 'low' | 'medium' | 'high';
}

export interface TimelineEvent {
  status: Status | 'deleted' | 'comment';
  title: string;
  description: string;
  timestamp: string;
  actor: string;
}

export interface CommentData {
  id: string;
  user: string;
  text: string;
  timestamp: string;
  isAuthority: boolean;
}

export interface Issue {
  id: string;
  title: string;
  category: IssueType;
  description: string;
  image?: string; // uploaded evidence as a data URL or hosted URL
  mediaKind?: EvidenceMediaKind;
  mediaMimeType?: string;
  afterImage?: string; // uploaded resolution evidence as a data URL or hosted URL
  location: LocationData;
  severity: Severity;
  urgencyScore: number; // 0 to 100
  status: Status;
  createdAt: string;
  updatedAt: string;
  reportedBy: string;
  reporterId?: string;
  verifications: number;
  verificationUsers: string[];
  karmaAwarded?: number;
  duplicateOf?: string;
  mergedIntoIssueId?: string;
  evidenceGallery?: EvidenceImage[];
  mergedSubmissionCount?: number;
  clusterRadiusMeters?: number;
  locationTrust?: LocationTrust;
  agenticTrace?: AgenticTrace;
  open311ServiceCode?: string;
  department?: string;
  slaHours?: number;
  visibleEvidence: string[];
  publicSafetyRisks: string[];
  authorityBrief?: string;
  timeline: TimelineEvent[];
  comments: CommentData[];
}

export interface LeaderboardItem {
  name: string;
  points: number;
  reportsCount: number;
  verificationsCount: number;
  rank: number;
  badge: string;
}

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  karma: number;
  reportCount: number;
  verificationCount: number;
  redeemedKarma: number;
  createdAt: string;
}

export interface RewardRedemption {
  id: string;
  userId: string;
  userName: string;
  rewardId: string;
  rewardTitle: string;
  karmaCost: number;
  status: 'requested' | 'approved' | 'fulfilled' | 'rejected' | 'cancelled';
  requestedAt: string;
}

export interface RewardCatalogItem {
  id: string;
  title: string;
  karmaCost: number;
  sponsor: string;
  description: string;
  image?: string;
}

export interface MapLocation {
  lat: number;
  lng: number;
  address: string;
  ward?: string;
}

export interface WardMetric {
  name: string;
  activeCount: number;
  resolvedCount: number;
  averageSlaPerformance: number; // percentage completed within SLA
  potholeCount: number;
  garbageCount: number;
  waterLeakCount: number;
  otherCount: number;
}
