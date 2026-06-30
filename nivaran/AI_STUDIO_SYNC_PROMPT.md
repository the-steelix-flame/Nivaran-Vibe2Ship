# AI Studio Sync Prompt

You said you can directly add files to Google AI Studio. Use the local files as the source of truth. If you want to ask AI Studio to reconcile the app after upload, paste this:

```text
The app has been upgraded to the latest Nivaran version. Keep the uploaded code as the source of truth and fix any build/runtime issues without reintroducing seeded or placeholder civic data.

Requirements:
1. Do not seed reports, users, map locations, leaderboard entries, or placeholder civic data.
2. Keep real signup/login for two roles:
   - citizen
   - authority
3. Keep authority signup protected by AUTHORITY_INVITE_CODE when that secret is configured.
4. Use server-side GEMINI_API_KEY only. Never expose the key in frontend code.
5. Keep the real OpenStreetMap map with browser geolocation, map-click report location selection, issue markers, and route overlay.
6. Keep image/video evidence reporting:
   - citizens can upload images or videos
   - live camera capture still creates image evidence
   - video evidence must preview in the report flow, issue detail, community feed, and evidence gallery
7. Keep image location integrity:
   - uploaded JPEG files should be inspected for GPS EXIF metadata
   - if a file or video upload has no photo geotag, require browser GPS or a map click through the app before filing
   - reject mismatches where image GPS and selected report point are far apart
8. Keep 50m clustering:
   - reports of the same category within 50 meters should merge into one civic case
   - every merged submission should appear in `evidenceGallery`
   - show image/video preview, uploader name, uploaded time, source, location source, EXIF status, and distance from primary issue
9. Keep live tracking:
   - keep `/api/issues/stream` as a server-sent events stream
   - the app header should show live tracking status
   - issue lists should update automatically after status changes, upvotes, comments, and new reports
10. Keep predictive engagement:
   - `/api/metrics` should include predictive hotspots generated from real report signals
   - `/api/metrics` should include citizen missions for gamified engagement
11. Keep Gemini features:
   - image evidence analysis in the report flow
   - route advice near the map
   - community summary endpoint
   - authority dispatch briefing
   - civic impact insights for weekly, monthly, and yearly reports
   - before-after resolution verification
12. Maximize agentic depth:
   - intake agent should output evidence confidence, duplicate risk, location cross-check, field crew instructions, resident safety message, escalation path, and next actions
   - route agent should output safer alternative, confidence, watch zones, and report prompts
   - community agent should output resident missions, trust signals, verification needs, and emerging clusters
   - authority agent should output crew sequencing, resources, SLA risks, duplicate clusters, and public communications
   - impact agent should output root causes, budget signals, preventive maintenance plan, and data-quality warnings
13. Keep the karma economy:
   - +20 karma for submitting a photo report
   - +10 reporter karma for each unique upvote
   - +3 karma for the citizen who upvotes
   - +50 reporter karma for Gemini-confirmed resolution
14. Keep goodies redemption as reviewed requests.
15. Keep judge demo mode:
   - `/api/demo/load` should load a prepared scenario without deleting real non-demo data
   - the login screen should keep Citizen demo and Authority demo buttons
   - demo credentials should remain citizen@demo.nivaran.local and authority@demo.nivaran.local with password Demo@12345 unless production security policy requires disabling demo mode after judging
16. Keep the Google Technology Proof section visible in the authenticated app.
17. Run the preview and fix any TypeScript, layout, or API route issues.

Database requirement:
- Enable the Google AI Studio Firebase integration for this web app.
- Use Firebase Authentication for users.
- Use Cloud Firestore for persistent collections:
  - users
  - issues
  - issues.evidenceGallery or issue evidence subcollections
  - comments or issue subcollections
  - rewardRedemptions
- Preserve the current data model and UI behavior, but replace local JSON-file persistence in `server.ts` with Firestore/Auth-backed storage.
- Keep role checks for citizen and authority users.
- Add Firestore Security Rules so users can update their own profile/reward requests, citizens can create reports and upvote other reports once, and authority users can update status/resolution fields.

Google AI Studio should inject GEMINI_API_KEY through Secrets. Optional secrets:
AUTH_SECRET
AUTHORITY_INVITE_CODE
```

Best direct-upload order:

1. `package.json`
2. `package-lock.json`
3. `server.ts`
4. `src/types.ts`
5. `src/utils/exifGps.ts`
6. `src/App.tsx`
7. `src/index.css`
8. `src/components/AuthPanel.tsx`
9. `src/components/ReportWizard.tsx`
10. `src/components/PublicMap.tsx`
11. `src/components/CommunityPage.tsx`
12. `src/components/IssueDetail.tsx`
13. `src/components/AuthorityDashboard.tsx`
14. `src/components/ImpactDashboard.tsx`
15. `src/components/RewardsPanel.tsx`
16. `src/components/ProfilePanel.tsx`
17. `.env.example`
18. `metadata.json`

After file upload, ask AI Studio:

```text
Enable Firebase Firestore & Authentication for this web app and migrate the current local JSON persistence/auth logic to Firebase. Keep the UI and API behavior the same, but make data durable across deployments.
```
