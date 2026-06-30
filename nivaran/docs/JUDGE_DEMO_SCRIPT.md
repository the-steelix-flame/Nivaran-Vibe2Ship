# Nivaran Judge Demo Script

Target duration: 3 minutes.

## 0:00 - 0:20: Set the Frame

Nivaran is a hyperlocal civic repair network for Community Hero. It turns citizen evidence into verified municipal work orders with AI-assisted intake, duplicate clustering, dispatch planning, and resolution verification.

Open the app and click **Citizen demo**. This loads a prepared scenario with citizens, an authority account, a duplicate cluster, a routed case, and a resolved case.

## 0:20 - 0:55: Citizen Evidence Intake

1. Show the Report tab and explain that a real user can upload image/video evidence or capture a live photo.
2. Point out the map-click/GPS location requirement.
3. Open the loaded pothole issue.
4. Point out the structured output already stored on the case:
   - category
   - severity
   - urgency
   - authority brief
   - resident safety message
   - field crew instruction
   - evidence confidence

Message to judges: this is not a passive complaint form; the AI turns raw evidence into an actionable civic case.

## 0:55 - 1:25: Community Verification and Duplicate Clustering

1. Switch to the Community tab.
2. Open the pothole case.
3. Show community upvotes and karma.
4. Show the second resident evidence item merged within 50m.
5. Show the clustered evidence gallery.

Message to judges: Nivaran prevents duplicate complaint noise and turns repeated citizen reports into stronger evidence for one case.

## 1:25 - 1:55: Agentic Operations Plan

Open Issue Detail and show the AI Civic Operations Plan.

Call out the visible stages:
1. Evidence intake
2. Trust and clustering
3. Priority and SLA
4. Crew dispatch
5. Resident communication
6. Resolution verification

Message to judges: every AI decision is traceable. Authorities can see why a case was prioritized, what to do next, and what residents should be told.

## 1:55 - 2:25: Authority Dispatch

Log out and click **Authority demo**, or log in manually:

```text
authority@demo.nivaran.local / Demo@12345
```

1. Open the Authority tab.
2. Show the prioritized dispatch queue.
3. Click Gemini Briefing.
4. Point out:
   - immediate actions
   - crew sequencing
   - resource needs
   - SLA breach risks
   - duplicate clusters
   - public communications
5. Export Open311 payload.

Message to judges: the output is compatible with municipal service-request systems, not just a dashboard.

## 2:25 - 2:45: Resolution Verification

In Issue Detail as authority:

1. Upload an after-repair image.
2. Use Gemini resolution verification.
3. Show the before-after comparison state and audit timeline.

Message to judges: the system closes the accountability loop and rewards the original reporter after verified resolution.

## 2:45 - 3:00: Impact and Winning Close

Open Impact.

Show:
- issue distribution
- hotspot clusters
- predictive hotspot forecast
- citizen missions
- weekly/monthly/yearly Gemini insights

Closing line:

Nivaran helps communities move from scattered complaints to verified, prioritized, transparent civic action.

## Manual Demo Credentials

```text
citizen@demo.nivaran.local / Demo@12345
authority@demo.nivaran.local / Demo@12345
```

## Google Technology Callouts

Mention these explicitly:

- Built and deployed through Google AI Studio.
- Server-side Gemini API with structured JSON outputs.
- Gemini Evidence Agent, Community Agent, Dispatch Agent, Impact Agent, Route Agent, and Resolution Agent.
- Firebase Auth, Cloud Firestore, and Firebase Storage are the production persistence path after the AI Studio migration.
- Cloud Run-ready production build with `/api/health` readiness checks.
