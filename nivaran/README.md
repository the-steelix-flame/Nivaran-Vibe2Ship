# Nivaran

Nivaran is a hyperlocal civic issue command center built for **Vibe2Ship Problem Statement 2: Community Hero - Hyperlocal Problem Solver**.

It helps citizens report local infrastructure problems with evidence, helps communities verify those problems, and helps authorities prioritize, route, resolve, and track civic work with AI-assisted operations.

Current AI Studio app:

```text
https://ai.studio/apps/0eac7628-8dcc-4986-83f6-433640a2e110
```

## One-Line Pitch

Nivaran turns citizen evidence into verified, AI-prioritized municipal work orders.

## Problem Statement Fit

The hackathon challenge asks for a platform that enables citizens to identify, report, validate, track, and resolve community issues through collaboration, data, and intelligent automation.

Nivaran directly supports:

- Image and video-based issue reporting
- AI-powered issue categorization
- Geo-location and mapping
- Community verification
- Real-time issue tracking
- Impact dashboards
- Predictive insights
- Gamification for citizen engagement
- Authority workflows for routing and resolution
- Transparent before-after resolution verification

## Core User Roles

### Citizens

Citizens can:

- Create accounts and log in
- Upload image or video evidence
- Capture evidence from a live camera
- Confirm report location using browser GPS, EXIF GPS, or map click
- Submit civic reports
- View reports on a live map
- Upvote reports they can verify
- Add comments and local context
- Earn karma for reporting and verification
- Track their profile, reports, and reward progress
- Redeem karma for reviewed reward requests

### Authorities

Authority users can:

- Access a role-based dispatch dashboard
- View prioritized civic cases
- Filter by category, severity, address, or issue ID
- Read AI-generated dispatch briefs
- Change report status
- Add official comments
- Export Open311-style service request payloads
- Upload after-repair evidence
- Use Gemini to verify before-after resolution

## Major Features

### 1. Real Civic Issue Reporting

Citizens can report:

- Potholes
- Water leaks
- Garbage issues
- Streetlight failures
- Drainage problems
- Road damage
- Other civic infrastructure concerns

Each report includes:

- Title
- Description
- Category
- Severity
- Evidence media
- Location
- Reporter
- Timestamp
- Status
- Timeline
- AI dispatch metadata

### 2. Image and Video Evidence

Nivaran supports:

- Uploaded images
- Uploaded videos
- Live camera image capture
- Evidence preview in the report flow
- Evidence preview in community feed
- Evidence preview in issue detail
- Clustered evidence gallery for duplicate reports

### 3. Location Trust and Verification

Location integrity is central to the product.

Nivaran supports:

- JPEG EXIF GPS extraction
- Browser GPS location
- Map-click report location
- Server-side location validation
- Rejection of mismatched image GPS and claimed report point
- Location confidence labels:
  - `verified`
  - `site_confirmed`
  - `needs_review`

If an uploaded file or video has no photo geotag, the user must confirm the location through browser GPS or map click.

### 4. 50m Duplicate Clustering

Duplicate civic reports are not treated as noise.

When a new report is within 50 meters of an active issue in the same category, Nivaran merges it into the existing case.

The merged case keeps:

- All evidence items
- Uploader attribution
- Upload timestamps
- Location source
- EXIF trust status
- Distance from primary issue
- Updated verification count
- Updated urgency score
- Updated AI agent trace

This helps authorities see one strong evidence cluster instead of many scattered duplicate complaints.

### 5. AI Civic Operations Plan

Every issue detail page contains an **AI Civic Operations Plan**.

The plan shows how the report moves from citizen signal to field action:

1. Evidence intake
2. Trust and clustering
3. Priority and SLA
4. Crew dispatch
5. Resident communication
6. Resolution verification

The plan uses the issue's `agenticTrace` to expose:

- Intake checks
- Merge decision
- Evidence confidence
- Civic risk score
- Recommended next actions
- Resident safety message
- Field crew instruction
- Escalation path
- Duplicate risk

This makes the AI workflow visible and auditable for judges, citizens, and authorities.

### 6. Gemini Evidence Intake

The report flow can call Gemini to analyze submitted image or video evidence.

Gemini returns structured JSON for:

- Category
- Title
- Severity
- Urgency score
- Visible evidence
- Public safety risks
- Open311 service code
- Department
- SLA hours
- Authority brief
- Evidence confidence
- Duplicate risk
- Field crew instruction
- Resident safety message
- Escalation path
- Recommended next actions
- Location cross-check

The Gemini key is used server-side. It is never exposed in frontend code.

### 7. Live Map and Routing

The app includes a real OpenStreetMap-based civic map with:

- Browser geolocation
- Map-click location selection
- Live report markers
- Selected issue centering
- Route drawing through OSRM
- Gemini route advice based on active civic hazards

The route assistant can explain:

- Civic hazards near the route
- Watch zones
- Areas to avoid
- Safer movement guidance
- Confidence level
- Reporting prompts

### 8. Community Verification

The community page helps residents validate local issues.

Citizens can:

- Filter reports by category
- Open detailed issue pages
- Upvote reports they can personally confirm
- View evidence galleries
- Add comments
- See location trust status
- Trigger Gemini community summaries

Rules:

- Reporters cannot upvote their own issue
- Each user can upvote a report only once
- A unique upvote increases the issue priority
- A unique upvote gives karma to both the reporter and the verifier

### 9. Karma and Rewards

Nivaran includes a simple civic incentive economy.

Karma rules:

- Filing a report: `+20 karma`
- Each unique community upvote: `+10 karma` to the reporter
- Upvoting another report: `+3 karma` to the verifier
- Gemini-confirmed resolution: `+50 karma` to the original reporter

Citizens can redeem karma for reviewed reward requests such as:

- Public transit credit
- Civic safety kit
- Local partner voucher

### 10. Authority Dispatch Dashboard

The authority dashboard includes:

- Urgent active case count
- Total active case count
- Resolved rate
- Prioritized dispatch queue
- Category filter
- Severity filter
- Search by title, address, or issue ID
- Open311 export
- Gemini authority briefing

Gemini authority briefing includes:

- Executive summary
- Immediate actions
- Traffic hotspots
- Dispatch plan
- Crew sequencing
- Resource needs
- SLA breach risks
- Duplicate clusters
- Public communications

### 11. Open311 Export

Authorities can export reports in an Open311-style payload.

Export includes:

- Service request ID
- Status
- Status notes
- Service name
- Service code
- Description
- Responsible agency
- SLA notice
- Requested and updated timestamps
- Address
- Latitude and longitude
- Verification score
- Priority
- Primary media
- Evidence gallery
- Location confidence

This makes the app easier to connect with municipal workflows.

### 12. Resolution Verification

Authorities can upload after-repair evidence.

Gemini compares before and after evidence and decides whether the issue appears resolved.

If accepted:

- Issue status becomes `resolved`
- After image is stored
- Timeline records Gemini confirmation
- Reporter gets resolution karma

If rejected:

- The case remains open
- The authority sees Gemini's rejection reason

### 13. Impact Dashboard

The impact dashboard includes:

- Civic issue distribution
- Total reports
- Active reports
- Resolved percentage
- SLA performance
- Leaderboard
- Real hotspot clusters
- Predictive hotspot forecast
- Citizen missions
- Weekly, monthly, and yearly Gemini insights

Gemini impact insights include:

- Improvement areas
- Prevention ideas
- Policy signals
- Root causes
- Budget signals
- Preventive maintenance plans
- Data quality warnings

### 14. Judge Demo Mode

The login screen includes:

- `Citizen demo`
- `Authority demo`

Demo mode loads a prepared civic scenario with:

- A critical pothole cluster with two evidence items within 50m
- A verified garbage collection issue
- A resolved water-leak issue with before-after evidence
- Demo citizens
- Demo authority account
- Karma
- Comments
- Timelines
- Open311 data
- Impact dashboard data

Manual demo credentials:

```text
citizen@demo.nivaran.local / Demo@12345
authority@demo.nivaran.local / Demo@12345
```

Demo mode is useful for judging because evaluators can see the full product immediately instead of starting from an empty database.

## Google Technologies

Current implementation uses:

- Google AI Studio Build Mode for app development
- Google AI Studio / Cloud Run deployment path
- Server-side Gemini API
- AI Studio-injected `GEMINI_API_KEY`
- Gemini structured JSON response schemas
- Google Technology Proof section in the UI

Gemini powers:

- Evidence Intake Agent
- Route Advice Agent
- Community Summary Agent
- Authority Dispatch Agent
- Impact Insight Agent
- Resolution Verification Agent

Production Google setup to complete in Google AI Studio:

- Firebase Authentication
- Cloud Firestore
- Firebase Storage
- Firestore Security Rules
- Cloud Run deployment
- AI Studio secrets

The file [html prompt.txt](html%20prompt.txt) contains a paste-ready prompt for Google AI Studio to complete this setup.

## Tech Stack

Frontend:

- React 19
- TypeScript
- Vite
- Tailwind CSS
- Motion
- Lucide React icons
- Leaflet map

Backend:

- Express
- TypeScript
- Server-side Gemini API through `@google/genai`
- Server-sent events for live issue sync
- Local JSON persistence for development
- Firestore-ready data model for production migration

Testing:

- TypeScript compiler check
- Node test runner integration test
- Production build verification

## Project Structure

```text
.
├── src/
│   ├── App.tsx
│   ├── main.tsx
│   ├── index.css
│   ├── types.ts
│   ├── utils/
│   │   └── exifGps.ts
│   └── components/
│       ├── AuthPanel.tsx
│       ├── ReportWizard.tsx
│       ├── PublicMap.tsx
│       ├── CommunityPage.tsx
│       ├── IssueDetail.tsx
│       ├── AuthorityDashboard.tsx
│       ├── ImpactDashboard.tsx
│       ├── RewardsPanel.tsx
│       └── ProfilePanel.tsx
├── docs/
│   ├── JUDGE_DEMO_SCRIPT.md
│   └── SUBMISSION_BRIEF.md
├── tests/
│   └── nivaran.api.test.mjs
├── server.ts
├── package.json
├── metadata.json
├── AI_STUDIO_SYNC_PROMPT.md
├── html prompt.txt
└── README.md
```

## Environment Variables

Create `.env.local` from `.env.example`.

Required for Gemini:

```bash
GEMINI_API_KEY="your_gemini_key_here"
```

Recommended:

```bash
AUTH_SECRET="use_a_long_random_secret"
AUTHORITY_INVITE_CODE="optional_authority_signup_code"
```

Optional:

```bash
NIVARAN_DATA_DIR="/tmp/nivaran-data"
DISABLE_DEMO_MODE="true"
```

Notes:

- Keep `DISABLE_DEMO_MODE` unset during judging.
- Set `DISABLE_DEMO_MODE=true` after the hackathon if demo mode should be unavailable in production.
- `NIVARAN_DATA_DIR` is useful for local test isolation or temporary deployment data.

## Run Locally

Prerequisite:

- Node.js 22+

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open:

```text
http://127.0.0.1:3000
```

Use the demo buttons on the login screen for the fastest walkthrough.

## Production-Style Run

Build the app:

```bash
npm run build
```

Start the built server:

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

The health endpoint reports non-sensitive readiness flags such as:

- Gemini key configured
- Static build available
- Runtime mode
- Custom data directory configured
- Demo mode enabled

## Scripts

```bash
npm run dev
npm run lint
npm test
npm run build
npm start
```

Script details:

- `npm run dev`: starts the Express server with Vite middleware
- `npm run lint`: runs `tsc --noEmit`
- `npm test`: builds the project and runs integration tests
- `npm run build`: builds frontend and bundles the server
- `npm start`: starts `dist/server.cjs`

## Tests

The integration test covers:

- Health readiness
- Citizen signup
- Authority signup
- Report creation
- Self-upvote rejection
- Community upvote
- Karma updates
- Duplicate clustering within 50m
- Authority-only status update
- Open311 export
- Judge demo mode loading

Run:

```bash
npm test
```

## API Overview

Authentication:

- `POST /api/auth/signup`
- `POST /api/auth/login`
- `GET /api/auth/me`

Demo:

- `POST /api/demo/load`

Issues:

- `GET /api/issues`
- `GET /api/issues/stream`
- `POST /api/issues`
- `POST /api/issues/analyze`
- `POST /api/issues/:id/verify`
- `PATCH /api/issues/:id/status`
- `POST /api/issues/:id/resolve`
- `POST /api/issues/:id/comment`
- `GET /api/issues/export-open311`

Metrics and rewards:

- `GET /api/metrics`
- `GET /api/leaderboard`
- `GET /api/rewards/catalog`
- `POST /api/rewards/redeem`

Map and routing:

- `GET /api/geocode`
- `GET /api/reverse-geocode`
- `GET /api/route`

Gemini:

- `POST /api/ai/route-advice`
- `POST /api/ai/community-summary`
- `POST /api/ai/authority-priority`
- `POST /api/ai/impact-insights`

Health:

- `GET /api/health`

## Data Model Highlights

Important TypeScript models are in [src/types.ts](src/types.ts).

Core objects:

- `Issue`
- `EvidenceImage`
- `LocationData`
- `LocationTrust`
- `AgenticTrace`
- `TimelineEvent`
- `CommentData`
- `PublicUser`
- `RewardRedemption`
- `RewardCatalogItem`

## Deployment Plan for Google AI Studio

Use [html prompt.txt](html%20prompt.txt) in Google AI Studio to complete the Google production setup.

AI Studio should:

1. Enable Firebase Authentication.
2. Enable Cloud Firestore.
3. Enable Firebase Storage.
4. Replace local JSON persistence with Firestore-backed storage.
5. Move uploaded media to Firebase Storage where practical.
6. Preserve the current UI and API behavior.
7. Preserve judge demo mode.
8. Preserve all Gemini agents.
9. Add Firestore Security Rules.
10. Configure secrets.
11. Deploy publicly through Cloud Run or the Google-recommended full-stack web app publishing path.
12. Verify the deployed URL remains accessible throughout judging.

## Judge Materials

- [Judge demo script](docs/JUDGE_DEMO_SCRIPT.md)
- [Submission brief](docs/SUBMISSION_BRIEF.md)
- [Google AI Studio completion prompt](html%20prompt.txt)

## Suggested Judge Demo Flow

1. Open the app.
2. Click `Citizen demo`.
3. Show the live report map and community feed.
4. Open the pothole cluster.
5. Show clustered evidence within 50m.
6. Show the AI Civic Operations Plan.
7. Log out.
8. Click `Authority demo`.
9. Show the authority dispatch queue.
10. Click Gemini Briefing.
11. Export Open311 payload.
12. Open the resolved water-leak case.
13. Show before-after resolution evidence.
14. Open Impact dashboard.
15. Show predictive hotspots and citizen missions.

## Submission Checklist

Before final submission:

- App is deployed publicly through Google AI Studio or Cloud Run.
- `GEMINI_API_KEY` is configured in secrets.
- Firebase Auth, Firestore, and Storage are enabled.
- Firestore Security Rules are reviewed.
- Demo mode works.
- Citizen demo works.
- Authority demo works.
- Open311 export works.
- Gemini evidence analysis works.
- Gemini authority briefing works.
- Gemini resolution verification works.
- `npm run lint` passes.
- `npm test` passes.
- `npm run build` passes.
- GitHub repo excludes local runtime data and secrets.
- Google Doc submission includes screenshots and the demo flow.

## Known Notes

- Local development currently uses JSON files for persistence.
- Production should use Firebase Auth, Cloud Firestore, and Firebase Storage.
- Demo mode is intended for judging and should be disabled after the hackathon if needed.
- The production build may warn about a large frontend chunk. It does not block the build.

## License

Apache-2.0 headers are included in source files generated for the project.
