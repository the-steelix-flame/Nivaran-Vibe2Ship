# Nivaran

Nivaran is a hyperlocal civic repair network built for **Vibe2Ship Problem Statement 2: Community Hero - Hyperlocal Problem Solver**.

It turns citizen evidence into verified, AI-prioritized municipal work orders. Citizens report local issues with media and location proof, communities validate those reports, and authorities get dispatch-ready case files with Open311 export, route advice, resolution verification, and impact intelligence.

Current AI Studio app:

```text
https://ai.studio/apps/0eac7628-8dcc-4986-83f6-433640a2e110
```

## What Nivaran Solves

Most civic issue workflows stop at complaint intake. Nivaran closes the loop:

1. A resident reports a civic hazard with image/video evidence and a verified location.
2. Gemini analyzes the evidence and produces structured municipal metadata.
3. Nearby duplicate reports within 50 meters merge into one stronger case.
4. Residents verify the case through unique upvotes and comments.
5. Authorities route, update, export, and resolve the case.
6. Gemini checks before/after resolution evidence.
7. Citizens earn karma and can redeem sponsor-funded rewards.
8. Impact analytics turn reports into prevention and budget signals.

## Core Roles

**Citizens**

- Create accounts and sign in.
- Use demo login for judging.
- Report potholes, water leaks, garbage, streetlight failures, drainage issues, road damage, and other civic infrastructure problems.
- Upload images or videos.
- Capture live camera evidence.
- Confirm locations using JPEG EXIF GPS, browser GPS, or map click.
- Run Gemini hazard analysis before filing.
- View live map markers and issue details.
- Upvote reports they can verify.
- Add local comments.
- Earn karma for reports, verifications, and resolved cases.
- Redeem karma for rewards.
- Track profile, stats, redemptions, reputation, and refunds.

**Authorities**

- Register or sign in as an authority account.
- Use optional invite-code protection through `AUTHORITY_INVITE_CODE`.
- View a role-gated authority command center.
- Search and filter active cases.
- Generate Gemini dispatch briefings.
- Change work-order status.
- Add official comments.
- Export Open311-style service request payloads.
- Upload after-repair evidence.
- Use Gemini to verify whether a repair is truly resolved.

**Public / Signed-Out Users**

- View the landing page.
- Explore the public map.
- Open public issue details.
- View impact insights entry points.
- Read the built-in user manual.
- Sign in or register to unlock reporting, upvoting, route advice, rewards, profile, and authority tools.

## Application Screens

### Landing Page

- Product overview for the civic repair network.
- Live counts for active reports, urgent reports, consensus-verified reports, and resolved rate.
- Recent ward activity feed.
- Issue cards that open the appropriate map view.
- Consensus protocol flow explaining evidence intake, consensus, dispatch, and resolution.
- Calls to join the network or explore the public map.

### Authentication

- Login and registration.
- Citizen and authority role selection.
- Authority invite code support when configured.
- Judge demo buttons:
  - Citizen demo
  - Authority demo
- Demo mode automatically loads a prepared civic scenario.
- Passwords are hashed with PBKDF2 and salted server-side.
- Sessions use signed bearer tokens backed by `AUTH_SECRET`.

### Citizen Report Map

- Report form and interactive map side by side.
- Evidence upload for images and videos.
- Live camera capture for image evidence.
- Media preview before submission.
- JPEG EXIF GPS extraction in the browser and on the server.
- Browser GPS button.
- Map-click location selection.
- Reverse geocoding for selected map points.
- Gemini hazard pre-analysis.
- Category dropdown for civic issue type.
- Description field.
- Submission creates a civic case or merges into an existing nearby case.

### Public / Citizen Map

- Leaflet map using OpenStreetMap tiles.
- Browser geolocation and "Locate me".
- Live issue markers.
- Severity-colored markers.
- Selected issue centering.
- Click map to choose a report point.
- Reverse geocoded status text.
- Report, urgent, and active heat counters.
- Route assistant with origin/destination search.
- OSRM driving route integration.
- Straight-line fallback route if OSRM is unavailable.
- Gemini route advice for signed-in users.
- Route advice can include hazards, watch zones, safer alternatives, avoid areas, civic tips, reporting prompts, and confidence.

### Issue Detail

- Full civic case view.
- Status, category, severity, location, ward, and filing time.
- Before evidence image/video.
- After-repair evidence when available.
- Authority-only after-photo upload and completion action.
- Clustered evidence gallery for merged reports.
- AI Civic Operations Plan.
- Evidence confidence, intake checks, duplicate-risk reasoning, resident safety message, field crew instruction, escalation path, and recommended next actions.
- Upvote/verification action.
- Reporter self-upvote prevention.
- One upvote per user per issue.
- Authority status controls.
- Work-order timeline.
- Citizen and authority comments.
- Authority-only Open311 payload modal.

### Community Hub

The Community page has two sub-tabs.

**AI Bulletins & Missions**

- Gemini community status summary.
- Resident missions.
- Emerging clustered hazard risks.
- Consensus verification priorities.
- Hazard prevention guidance.
- Queue of unverified reports that need the 3-resident consensus threshold.

**Neighborhood Discussion Board**

- Local discussion posts stored in browser `localStorage`.
- Seeded examples for announcements, success stories, hazard updates, Q&A, and discussions.
- Search by title, content, author, or ward.
- Filter by category.
- Filter by city.
- Create a new neighborhood bulletin.
- Upvote/like discussion posts.
- Expand comment threads.
- Add replies as the current signed-in user.

### Authority Command Center

- Active civic cases count.
- Critical/high urgency count.
- Resolution rate.
- Consensus verification count.
- Search by ID, title, ward, address, or description.
- Filter by status, category, and severity.
- Prioritized dispatch queue.
- Status chips and urgency scores.
- Gemini Municipal Operations Briefing.
- Briefing includes executive summary, immediate actions, traffic hotspots, dispatch plan, crew sequencing, resource needs, SLA breach risks, duplicate clusters, and public communications.
- Issue drill-down into the full detail view.

### Impact Dashboard

- Weekly, monthly, and yearly period switcher.
- Gemini AI civic impact insights.
- Executive summary.
- Root causes and material triggers.
- Preventive maintenance playbook.
- Capital budget allocation signals.
- Infrastructure policy warnings.
- Data quality warnings.
- Server metrics API also exposes totals, category counts, hotspots, predictive hotspots, and citizen missions.

### Rewards Catalog

- Citizen-only Goodies page.
- Available civic karma balance.
- Redeemed karma total.
- Progress toward higher-value rewards.
- Sponsor-funded reward catalog.
- Redeemable reward requests:
  - Public Transit Credit Voucher - 250 karma
  - Eco-Active Civic Safety Kit - 400 karma
  - Local Bakery & Cafe Voucher - 650 karma
  - Sponsor a Street Tree Planting - 350 karma
  - Municipal e-Library Premium Pass - 150 karma
  - Community Marketplace Gift Card - 800 karma
- Redemption creates a reviewed request.
- Insufficient-karma checks.
- Success messaging after redemption.

### Profile

- User identity, email, join date, and role.
- Reputation levels:
  - Civic Novice
  - Local Guardian
  - Neighborhood Hero
  - Civic Champion
- Karma balance.
- Redeemed karma.
- Reports filed.
- Verifications cast.
- Reward redemption history.
- Redemption statuses: requested, approved, fulfilled, rejected, cancelled.
- Cancel-and-refund flow for requested redemptions.
- Refresh redemptions.
- Sign out.

### User Manual

- Built-in app guide.
- Citizen workflow.
- Authority workflow.
- Google technology proof section.
- Live stats for active, urgent, verified, and resolved reports.
- Summary of map, consensus, routing, and AI insight systems.

## Civic Issue Features

### Supported Issue Categories

- `pothole`
- `water_leak`
- `garbage`
- `streetlight`
- `drainage`
- `road_damage`
- `other`

### Status Workflow

- `reported`
- `verified`
- `routed`
- `in_progress`
- `resolved`
- `duplicate`

### Severity Levels

- `low`
- `medium`
- `high`
- `critical`

### Evidence Support

- Image uploads.
- Video uploads.
- Live camera snapshots.
- Base64 data URL storage in local/dev mode.
- MIME type tracking.
- Before/after repair media.
- Evidence gallery for merged submissions.
- Uploader attribution.
- Upload timestamps.
- Media source tracking:
  - `file_upload`
  - `camera_capture`
- Media kind tracking:
  - `image`
  - `video`

### Location Trust

Nivaran treats location integrity as a core part of civic trust.

Supported location sources:

- `image_exif`
- `browser_gps`
- `map_click`
- `camera_capture`

Trust logic:

- JPEG EXIF GPS is parsed in the browser and again on the server.
- Uploaded photos without EXIF GPS must use browser GPS or map-click confirmation.
- Videos require browser GPS or map-click confirmation.
- The server rejects a photo if its EXIF GPS is more than 150 meters away from the selected report point.
- Location confidence can be:
  - `verified`
  - `site_confirmed`
  - `needs_review`

### Duplicate Clustering

Nivaran merges new submissions into an existing unresolved case when:

- The existing case is not resolved.
- The category matches, or one side is `other`.
- The new location is within 50 meters of the existing primary issue location.

When a duplicate is merged:

- The new media is appended to `evidenceGallery`.
- Distance from the primary case is stored.
- The contributor is added as a verifier when unique.
- Verification count increases.
- Status can move from `reported` to `verified` after 3 unique verifications.
- Severity and urgency are recalculated upward when needed.
- The AI trace records the merge decision.
- The timeline records the merged evidence event.
- The contributor still receives report karma.

### Priority Scoring

The server recalculates issue priority from:

- Severity weight.
- Age boost.
- Community verification boost.

Priority is capped at 100.

## Gemini-Powered Agents

All Gemini calls are made server-side through `@google/genai`. The browser never receives the Gemini API key.

Default model:

```text
gemini-2.5-flash
```

Override with:

```text
GEMINI_MODEL
```

### Evidence Intake Agent

Endpoint:

```text
POST /api/issues/analyze
```

Analyzes uploaded image/video evidence and returns structured municipal metadata:

- Category.
- Title.
- Severity.
- Urgency score.
- Visible evidence.
- Public safety risks.
- Open311 service code.
- Department.
- SLA hours.
- Authority brief.
- Summary outline.
- Evidence confidence.
- Duplicate risk.
- Field crew instruction.
- Resident safety message.
- Escalation path.
- Recommended next actions.
- Location cross-check.

### Route Advice Agent

Endpoint:

```text
POST /api/ai/route-advice
```

Uses active civic issues plus a drawn route summary to produce:

- Headline.
- Recommendation.
- Avoid areas.
- Traffic-sensitive risks.
- Civic tips.
- Safer alternative.
- Watch zones.
- Report prompts.
- Confidence.

### Community Summary Agent

Endpoint:

```text
POST /api/ai/community-summary
```

Turns live reports into:

- Community summary.
- Resident actions.
- Trust signals.
- Emerging clusters.
- Verification needs.
- Resident missions.

### Authority Dispatch Agent

Endpoint:

```text
POST /api/ai/authority-priority
```

Creates:

- Executive summary.
- Immediate actions.
- Traffic hotspots.
- Dispatch plan.
- Crew sequencing.
- Resource needs.
- SLA breach risks.
- Duplicate cluster notes.
- Public communications.

### Impact Insight Agent

Endpoint:

```text
POST /api/ai/impact-insights?period=weekly|monthly|yearly
```

Produces:

- Periodic summary.
- Improvement areas.
- Prevention ideas.
- Policy signals.
- Root causes.
- Budget signals.
- Preventive maintenance plan.
- Data quality warnings.

### Resolution Verification Agent

Endpoint:

```text
POST /api/issues/:id/resolve
```

Compares before/after evidence and returns:

- Whether the issue appears resolved.
- Reasoning.
- Quality rating.

If Gemini rejects the repair, the issue remains open.

## Open311 Support

Nivaran prepares Open311-style service request data for municipal interoperability.

Single issue export is shown inside the authority issue-detail modal.

Bulk export endpoint:

```text
GET /api/issues/export-open311
```

Export includes:

- `service_request_id`
- `status`
- `status_notes`
- `service_name`
- `service_code`
- `description`
- `agency_responsible`
- `service_notice`
- `requested_datetime`
- `updated_datetime`
- `address`
- `lat`
- `long`
- `verify_score`
- `priority`
- `media_url`
- `media_gallery`
- `location_confidence`

Category-to-service-code mapping:

- Pothole: `311-RD-POT`
- Water leak: `311-WAT-PIPE`
- Garbage: `311-SAN-DUMP`
- Streetlight: `311-ELEC-LIGHT`
- Drainage: `311-DRN-BLOCK`
- Road damage: `311-RD-DMG`
- Other: `311-OTH`

## Karma Economy

Karma rules implemented by the server:

- Filing a new report: `+20` karma to the reporter.
- Adding nearby evidence that merges into a case: `+20` karma to the contributor.
- Unique upvote: `+10` karma to the original reporter.
- Unique upvote: `+3` karma to the verifier.
- Gemini-confirmed resolution: `+50` karma to the original reporter.
- Reward redemption subtracts the reward cost.
- Cancelling a requested redemption refunds the reward cost.

Verification rules:

- Reporters cannot upvote their own issue.
- A user can upvote the same issue only once.
- An issue reaches `verified` status at 3 unique verifications.

## Live Sync

The app uses server-sent events for automatic issue refresh.

Endpoint:

```text
GET /api/issues/stream
```

Behavior:

- Emits an `issues` event immediately.
- Re-emits the latest issue list every 5 seconds.
- Header displays live tracking status.
- UI refreshes after new reports, comments, upvotes, and status changes.

## Persistence

Nivaran supports two persistence modes.

### Firestore Cloud Sync

On startup, the server tries to connect to Firebase Admin / Firestore using:

- `firebase-applet-config.json`
- `GOOGLE_CLOUD_PROJECT`
- `firestoreDatabaseId`

Collections used:

- `users`
- `issues`
- `redemptions`

If Firestore is empty and local JSON files exist, the server attempts to migrate local users, issues, and redemptions into Firestore.

### Local JSON Fallback

If Firestore is unavailable or permission-denied in the local sandbox, the app falls back to JSON files:

- `issues-db.json`
- `users-db.json`
- `redemptions-db.json`

By default these are written in the project root. Override the data directory with:

```text
NIVARAN_DATA_DIR
```

The server also writes diagnostic logs to:

```text
server.log
```

## Judge Demo Mode

The login screen has demo buttons that call:

```text
POST /api/demo/load
```

Manual demo credentials:

```text
citizen@demo.nivaran.local / Demo@12345
authority@demo.nivaran.local / Demo@12345
```

Demo mode loads:

- Demo citizen account.
- Demo verifier account.
- Demo authority account.
- Critical pothole cluster with multiple evidence items within 50 meters.
- Verified garbage issue.
- Resolved water-leak issue with before/after evidence.
- Karma balances.
- Comments.
- Timelines.
- Open311 metadata.
- Authority guidance.
- AI operations traces.

Set this after judging to disable demo loading:

```text
DISABLE_DEMO_MODE=true
```

## Suggested Judge Demo Flow

1. Open the app.
2. Click `Citizen demo`.
3. Show the landing metrics.
4. Open the Report Map.
5. Show image/video upload, camera capture, GPS, map click, and Gemini hazard analysis.
6. Open the pothole cluster.
7. Show clustered evidence within 50 meters.
8. Show the AI Civic Operations Plan.
9. Open Community.
10. Show AI bulletins, verification queue, and discussion board.
11. Open Goodies and Profile.
12. Log out.
13. Click `Authority demo`.
14. Open Authority.
15. Generate Gemini dispatch brief.
16. Open an issue and export Open311 payload.
17. Show status controls and resolution upload.
18. Open Impact and switch weekly/monthly/yearly insights.

## API Overview

### Health

- `GET /api/health` - readiness, runtime mode, storage mode, Gemini key flag, demo mode flag, and static build availability.

### Demo

- `POST /api/demo/load` - loads the prepared judge scenario unless demo mode is disabled.

### Authentication

- `POST /api/auth/signup` - creates citizen or authority account.
- `POST /api/auth/login` - returns signed token and public user.
- `GET /api/auth/me` - returns current authenticated user.

### Issues

- `GET /api/issues` - returns all issues.
- `GET /api/issues/stream` - SSE live issue stream.
- `POST /api/issues` - creates or clusters an issue.
- `POST /api/issues/analyze` - Gemini evidence analysis.
- `POST /api/issues/:id/verify` - unique community upvote.
- `PATCH /api/issues/:id/status` - authority status update.
- `POST /api/issues/:id/resolve` - authority resolution with Gemini before/after verification.
- `POST /api/issues/:id/comment` - adds citizen or official comment.
- `GET /api/issues/export-open311` - exports all issues as Open311-style payloads.

### Rewards

- `GET /api/rewards/catalog` - reward catalog.
- `POST /api/rewards/redeem` - creates a reward redemption request.
- `GET /api/rewards/redemptions` - current user's redemption history.
- `POST /api/rewards/redemptions/:id/cancel` - cancels a requested redemption and refunds karma.

### Metrics

- `GET /api/metrics` - totals, categories, hotspots, predictive hotspots, and citizen missions.
- `GET /api/leaderboard` - citizen leaderboard sorted by karma.

### Map And Routing

- `GET /api/geocode?q=...` - Nominatim geocoding with procedural fallback.
- `GET /api/reverse-geocode?lat=...&lng=...` - reverse geocoding.
- `GET /api/route?startLat=...&startLng=...&endLat=...&endLng=...` - OSRM route with fallback geometry.

### Gemini

- `POST /api/ai/route-advice`
- `POST /api/ai/community-summary`
- `POST /api/ai/authority-priority`
- `POST /api/ai/impact-insights?period=weekly|monthly|yearly`

## Data Model Highlights

Main TypeScript models live in `src/types.ts`.

Important models:

- `Issue`
- `EvidenceImage`
- `LocationData`
- `ImageGeoData`
- `LocationTrust`
- `AgenticTrace`
- `TimelineEvent`
- `CommentData`
- `PublicUser`
- `RewardRedemption`
- `RewardCatalogItem`
- `MapLocation`
- `WardMetric`

Important issue fields:

- Identity: `id`, `title`, `category`, `description`
- Media: `image`, `mediaKind`, `mediaMimeType`, `afterImage`, `evidenceGallery`
- Location: `location`, `locationTrust`
- Priority: `severity`, `urgencyScore`, `slaHours`
- Workflow: `status`, `timeline`, `comments`
- Community: `reportedBy`, `reporterId`, `verifications`, `verificationUsers`, `karmaAwarded`
- Clustering: `duplicateOf`, `mergedIntoIssueId`, `mergedSubmissionCount`, `clusterRadiusMeters`
- AI: `agenticTrace`, `visibleEvidence`, `publicSafetyRisks`, `authorityBrief`
- Municipal: `open311ServiceCode`, `department`

## Tech Stack

Frontend:

- React 19
- TypeScript
- Vite 6
- Tailwind CSS 4
- Motion
- Lucide React
- Leaflet and OpenStreetMap

Backend:

- Express
- TypeScript
- `tsx` for local development
- `esbuild` for server bundling
- Server-side Gemini API through `@google/genai`
- Firebase Admin / Firestore support
- Local JSON fallback persistence
- Server-sent events
- OSRM route service with fallback route generation
- Nominatim geocoding with fallback coordinates

Build/deploy:

- Vite frontend build.
- Bundled Node server at `dist/server.cjs`.
- Static frontend served by Express in production.
- Cloud Run / Google AI Studio deployment path.

## Project Structure

```text
.
|-- .env.example
|-- firebase-applet-config.json
|-- firestore.rules
|-- index.html
|-- metadata.json
|-- package.json
|-- package-lock.json
|-- server.ts
|-- tsconfig.json
|-- vite.config.ts
|-- README.md
|-- src/
|   |-- App.tsx
|   |-- main.tsx
|   |-- index.css
|   |-- types.ts
|   |-- utils/
|   |   `-- exifGps.ts
|   `-- components/
|       |-- AuthPanel.tsx
|       |-- AuthorityDashboard.tsx
|       |-- CommunityPage.tsx
|       |-- ImpactDashboard.tsx
|       |-- IssueDetail.tsx
|       |-- LandingPage.tsx
|       |-- ProfilePanel.tsx
|       |-- PublicMap.tsx
|       |-- ReportWizard.tsx
|       `-- RewardsPanel.tsx
`-- nivaran/
    |-- README.md
    |-- AI_STUDIO_SYNC_PROMPT.md
    |-- html prompt.txt
    |-- hello.html
    |-- docs/
    |   |-- JUDGE_DEMO_SCRIPT.md
    |   `-- SUBMISSION_BRIEF.md
    `-- tests/
        `-- nivaran.api.test.mjs
```

## Environment Variables

The server reads from `process.env`. Google AI Studio injects secrets at runtime. For local terminal runs, set these in your shell before starting the server.

Required for live Gemini features:

```bash
GEMINI_API_KEY="your_gemini_api_key"
```

Recommended:

```bash
AUTH_SECRET="use-a-long-random-secret"
AUTHORITY_INVITE_CODE="optional-authority-signup-code"
```

Optional:

```bash
GEMINI_MODEL="gemini-2.5-flash"
PORT="3000"
NIVARAN_DATA_DIR="/tmp/nivaran-data"
DISABLE_DEMO_MODE="true"
GOOGLE_CLOUD_PROJECT="your-google-cloud-project"
```

`.env.example` documents the expected variables, but the current server code reads environment variables directly. In a local PowerShell session you can set one like this:

```powershell
$env:GEMINI_API_KEY="your_gemini_api_key"
```

## Run Locally

Prerequisite:

- Node.js 22 or newer is recommended.

Install dependencies:

```bash
npm install
```

Start the dev server:

```bash
npm run dev
```

Open:

```text
http://127.0.0.1:3000
```

The dev server runs Express with Vite middleware, so the API and frontend are served from the same origin.

## Production-Style Run

Build:

```bash
npm run build
```

Start:

```bash
npm start
```

Open:

```text
http://127.0.0.1:3000
```

Health check:

```text
http://127.0.0.1:3000/api/health
```

## Scripts

```bash
npm run dev
npm run build
npm start
npm run lint
npm test
```

Script behavior:

- `npm run dev` starts `tsx server.ts`.
- `npm run build` builds the Vite frontend and bundles `server.ts` into `dist/server.cjs`.
- `npm start` runs the built server.
- `npm run lint` runs `tsc --noEmit`.
- `npm test` currently builds and then runs `node --test tests/*.test.mjs`.

Current repository note: the sample integration test is stored at `nivaran/tests/nivaran.api.test.mjs`, while the root `package.json` test script points to `tests/*.test.mjs`. Align the test path or move the test into a root `tests/` directory before relying on `npm test` from the root.

## Testing Coverage In The Sample Test

The included Node test artifact covers:

- Health readiness.
- Citizen signup.
- Authority signup.
- Report creation.
- Location trust.
- Self-upvote rejection.
- Community upvote.
- Karma updates.
- Duplicate clustering within 50 meters.
- Authority-only status update.
- Open311 export.
- Judge demo loading.

## Google AI Studio And Firebase Plan

Nivaran is already structured for the Google AI Studio full-stack path:

- AI Studio Build Mode project metadata in `metadata.json`.
- Server-side Gemini calls.
- AI Studio secret pattern for `GEMINI_API_KEY`.
- Firebase app config in `firebase-applet-config.json`.
- Firestore connection attempt through Firebase Admin.
- Cloud Run-ready production server.
- `/api/health` readiness flags.

Production setup should complete:

- Firebase Authentication for email/password users.
- Role metadata for `citizen` and `authority`.
- Cloud Firestore durable collections.
- Firebase Storage for media instead of large base64 JSON documents.
- Tight Firestore Security Rules.
- Cloud Run or Google AI Studio publishing.
- Runtime secrets for Gemini and auth.

Helpful files:

- `nivaran/AI_STUDIO_SYNC_PROMPT.md`
- `nivaran/html prompt.txt`
- `nivaran/docs/JUDGE_DEMO_SCRIPT.md`
- `nivaran/docs/SUBMISSION_BRIEF.md`

Important security note: the current `firestore.rules` file is permissive (`allow read, write: if true`) and should be replaced before production.

## Submission Checklist

- Public deployed URL is available.
- `GEMINI_API_KEY` is configured in secrets.
- `AUTH_SECRET` is set to a strong value.
- Authority invite code is configured if required.
- Demo mode works for judges.
- Citizen demo loads.
- Authority demo loads.
- Map markers render.
- Geolocation and camera permissions work.
- Gemini evidence analysis works.
- Gemini route advice works.
- Gemini community summary works.
- Gemini authority briefing works.
- Gemini impact insights work.
- Gemini resolution verification works.
- Open311 export works.
- Reward redemption and cancellation work.
- Firestore or local JSON persistence is confirmed.
- Firestore Security Rules are hardened before production.
- `npm run build` passes.
- `npm run lint` passes.
- Test path is aligned before running `npm test` from the root.

## Known Notes

- Local development can run without `GEMINI_API_KEY`, but Gemini-powered endpoints will return errors or fallback responses depending on the route.
- Evidence is stored as base64 data URLs in local/dev mode, which is fine for demos but should move to Firebase Storage for production.
- Firestore connection falls back to local JSON persistence when credentials or permissions are unavailable.
- The sample Firestore rules are not production safe.
- Demo mode is meant for judging and should be disabled after evaluation if public access is a concern.
- The frontend bundle may be large because the app includes maps, UI, and multiple rich workflows.

## License

Source files include Apache-2.0 headers where generated for the project.
