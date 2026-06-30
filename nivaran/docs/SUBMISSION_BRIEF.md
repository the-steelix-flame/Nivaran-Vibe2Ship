# Nivaran Submission Brief

## Problem Statement

Problem Statement 2: Community Hero - Hyperlocal Problem Solver.

## One-Line Pitch

Nivaran turns citizen evidence into verified, AI-prioritized municipal work orders.

## Solution Overview

Citizens report civic issues with image or video evidence and real map coordinates. Nivaran verifies location trust, clusters duplicate reports within 50 meters, rewards community verification with karma, and gives authorities a prioritized dispatch queue with Open311 export. Gemini powers structured evidence intake, route advice, community summaries, authority planning, impact insights, and before-after resolution verification.

The app includes a judge demo mode so evaluators can load a realistic civic scenario immediately instead of starting from an empty database.

## Rubric Alignment

### Problem Solving and Impact

Nivaran addresses fragmented civic reporting by creating a transparent flow from report to verification to dispatch to resolution. The app supports potholes, leaks, garbage, streetlights, drainage, road damage, and other local infrastructure issues.

### Agentic Depth

The product exposes an AI Civic Operations Plan for every case:

- Evidence intake
- Location trust and duplicate clustering
- Priority and SLA planning
- Field crew dispatch guidance
- Resident communication guidance
- Resolution verification

Gemini agents also generate route safety advice, community briefs, authority dispatch plans, impact insights, and closure verification.

### Innovation and Creativity

Key innovations:

- GPS EXIF and site-confirmed location trust
- 50m duplicate clustering into a single civic case
- Clustered evidence gallery with uploader attribution
- Karma incentives for reports and unique verification
- Gemini-assisted before-after resolution checks
- Open311-style municipal export
- Predictive hotspots and citizen missions from real report signals
- Judge demo mode with clustered, routed, verified, and resolved cases

### Google Technologies

Current implementation uses:

- Google AI Studio build and deployment path
- Server-side Gemini API
- Gemini structured JSON schemas for all AI outputs
- AI Studio secrets pattern for `GEMINI_API_KEY`
- Cloud Run-ready production health checks

Production deployment plan in Google AI Studio:

- Firebase Authentication for users
- Cloud Firestore for durable civic data
- Firebase Storage for evidence media
- Cloud Run hosting through AI Studio deployment

The app UI contains a Google Technology Proof section so judges can quickly see where Gemini, AI Studio secrets, Firebase handoff, and Cloud Run readiness fit into the architecture.

### Product Experience and Design

The app has role-based experiences for citizens and authorities. Citizens get a report flow, map, community verification, rewards, and profile. Authorities get dispatch, status updates, Open311 export, and Gemini planning. Impact dashboards show metrics, hotspots, forecasts, missions, and periodic AI insights.

### Technical Implementation

The current codebase includes:

- React 19 + Vite frontend
- Express server
- Server-sent event live sync
- Server-side Gemini calls
- TypeScript model definitions
- OpenStreetMap and routing integration
- Integration tests for the core civic workflow
- Production health readiness endpoint
- Judge demo mode endpoint with prepared users and civic cases

## Judge Demo Mode

Use the buttons on the login screen:

- Citizen demo
- Authority demo

Manual credentials:

```text
citizen@demo.nivaran.local / Demo@12345
authority@demo.nivaran.local / Demo@12345
```

The demo loads:

- a critical pothole cluster with two resident evidence items within 50m
- a verified garbage collection issue
- a resolved water-leak issue with before-after evidence
- karma, comments, status timelines, authority guidance, and impact dashboard data

## Demo Flow

1. Citizen signs up and files a geotagged report.
2. Gemini analyzes evidence and creates an authority-ready civic case.
3. Community verifies and duplicate nearby evidence is clustered.
4. Authority sees the prioritized queue and AI dispatch briefing.
5. Authority exports Open311 payload.
6. Authority uploads after-photo and Gemini verifies closure.
7. Impact dashboard updates with hotspots, forecasts, and citizen missions.

## Why This Can Win

Nivaran demonstrates a complete loop: report, verify, route, resolve, reward, and learn. It does not stop at issue intake; it creates operational intelligence for residents, authorities, and city improvement planning.
