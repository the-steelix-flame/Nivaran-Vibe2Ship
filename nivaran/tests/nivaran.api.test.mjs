import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");
const onePixelPng = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p9sAAAAASUVORK5CYII=";

let server;
let dataDir;
let baseUrl;
let stdout = "";
let stderr = "";

async function wait(ms) {
  await new Promise(resolve => setTimeout(resolve, ms));
}

async function waitForHealth() {
  for (let attempt = 0; attempt < 50; attempt += 1) {
    if (server.exitCode !== null) {
      throw new Error(`Server exited early with code ${server.exitCode}\nSTDOUT:\n${stdout}\nSTDERR:\n${stderr}`);
    }
    try {
      const response = await fetch(`${baseUrl}/api/health`);
      if (response.ok) return response.json();
    } catch {
      // Server is still starting.
    }
    await wait(200);
  }
  throw new Error(`Server did not become healthy\nSTDOUT:\n${stdout}\nSTDERR:\n${stderr}`);
}

async function api(pathname, options = {}) {
  const response = await fetch(`${baseUrl}${pathname}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(options.headers || {})
    }
  });
  const text = await response.text();
  const body = text ? JSON.parse(text) : null;
  return { response, body };
}

async function signup(name, email, role = "citizen") {
  const { response, body } = await api("/api/auth/signup", {
    method: "POST",
    body: JSON.stringify({
      name,
      email,
      password: "testpass123",
      role
    })
  });
  assert.equal(response.status, 201, body?.error);
  assert.ok(body.token);
  assert.equal(body.user.role, role);
  return body;
}

function auth(token) {
  return { Authorization: `Bearer ${token}` };
}

before(async () => {
  dataDir = await mkdtemp(path.join(os.tmpdir(), "nivaran-test-"));
  const port = 3100 + Math.floor(Math.random() * 500);
  baseUrl = `http://127.0.0.1:${port}`;
  server = spawn(process.execPath, ["dist/server.cjs"], {
    cwd: repoRoot,
    env: {
      ...process.env,
      NODE_ENV: "production",
      PORT: String(port),
      NIVARAN_DATA_DIR: dataDir,
      AUTH_SECRET: "test-secret-for-nivaran-api-suite",
      AUTHORITY_INVITE_CODE: "",
      GEMINI_API_KEY: ""
    },
    stdio: ["ignore", "pipe", "pipe"]
  });
  server.stdout.on("data", chunk => {
    stdout += chunk.toString();
  });
  server.stderr.on("data", chunk => {
    stderr += chunk.toString();
  });
  await waitForHealth();
});

after(async () => {
  if (server && server.exitCode === null) {
    server.kill();
  }
  if (dataDir) {
    await rm(dataDir, { recursive: true, force: true });
  }
});

test("civic workflow supports reporting, clustering, karma, authority routing, and Open311 export", async () => {
  const health = await waitForHealth();
  assert.equal(health.status, "ok");
  assert.equal(health.runtimeMode, "production");
  assert.equal(health.readiness.staticBuildAvailable, true);
  assert.equal(health.readiness.dataDirectoryConfigured, true);

  const reporter = await signup("Asha Reporter", "asha@example.com");
  const verifier = await signup("Ravi Verifier", "ravi@example.com");
  const clusterReporter = await signup("Meera Cluster", "meera@example.com");
  const authority = await signup("Ward Officer", "ward@example.com", "authority");

  const firstLocation = {
    lat: 28.6139,
    lng: 77.209,
    address: "India Gate, New Delhi",
    ward: "Central ward"
  };

  const createResult = await api("/api/issues", {
    method: "POST",
    headers: auth(reporter.token),
    body: JSON.stringify({
      title: "Dangerous pothole near crossing",
      category: "pothole",
      description: "Large pothole is forcing vehicles to swerve near the crossing.",
      image: onePixelPng,
      mediaKind: "image",
      mediaMimeType: "image/png",
      imageSource: "file_upload",
      locationSource: "map_click",
      location: firstLocation,
      severity: "high",
      urgencyScore: 80,
      visibleEvidence: ["Road surface damage visible"],
      publicSafetyRisks: ["Vehicle swerving risk"],
      department: "Road maintenance",
      slaHours: 24,
      authorityBrief: "Dispatch road crew before peak traffic."
    })
  });
  assert.equal(createResult.response.status, 201, createResult.body?.error);
  assert.match(createResult.body.id, /^issue-/);
  assert.equal(createResult.body.verifications, 1);
  assert.equal(createResult.body.locationTrust.confidence, "site_confirmed");

  const issueId = createResult.body.id;
  const reporterMe = await api("/api/auth/me", { headers: auth(reporter.token) });
  assert.equal(reporterMe.body.user.karma, 20);
  assert.equal(reporterMe.body.user.reportCount, 1);

  const selfUpvote = await api(`/api/issues/${issueId}/verify`, {
    method: "POST",
    headers: auth(reporter.token)
  });
  assert.equal(selfUpvote.response.status, 400);

  const verifierUpvote = await api(`/api/issues/${issueId}/verify`, {
    method: "POST",
    headers: auth(verifier.token)
  });
  assert.equal(verifierUpvote.response.status, 200, verifierUpvote.body?.error);
  assert.equal(verifierUpvote.body.verifications, 2);
  assert.equal(verifierUpvote.body.karmaAwarded, 30);

  const reporterAfterUpvote = await api("/api/auth/me", { headers: auth(reporter.token) });
  assert.equal(reporterAfterUpvote.body.user.karma, 30);
  const verifierAfterUpvote = await api("/api/auth/me", { headers: auth(verifier.token) });
  assert.equal(verifierAfterUpvote.body.user.karma, 3);

  const duplicateResult = await api("/api/issues", {
    method: "POST",
    headers: auth(clusterReporter.token),
    body: JSON.stringify({
      title: "Same pothole from another angle",
      category: "pothole",
      description: "Confirming the same road damage with another location-tagged photo.",
      image: onePixelPng,
      mediaKind: "image",
      mediaMimeType: "image/png",
      imageSource: "file_upload",
      locationSource: "map_click",
      location: {
        ...firstLocation,
        lat: 28.614,
        lng: 77.2091,
        address: "India Gate crossing, second angle"
      },
      severity: "medium",
      urgencyScore: 60
    })
  });
  assert.equal(duplicateResult.response.status, 200, duplicateResult.body?.error);
  assert.equal(duplicateResult.body.mergedIntoIssueId, issueId);
  assert.equal(duplicateResult.body.evidenceGallery.length, 2);
  assert.equal(duplicateResult.body.verifications, 3);
  assert.equal(duplicateResult.body.status, "verified");
  assert.equal(duplicateResult.body.agenticTrace.duplicateRisk, "high");

  const citizenStatusAttempt = await api(`/api/issues/${issueId}/status`, {
    method: "PATCH",
    headers: auth(reporter.token),
    body: JSON.stringify({ status: "routed" })
  });
  assert.equal(citizenStatusAttempt.response.status, 403);

  const authorityStatus = await api(`/api/issues/${issueId}/status`, {
    method: "PATCH",
    headers: auth(authority.token),
    body: JSON.stringify({ status: "routed" })
  });
  assert.equal(authorityStatus.response.status, 200, authorityStatus.body?.error);
  assert.equal(authorityStatus.body.status, "routed");

  const exportResult = await api("/api/issues/export-open311");
  assert.equal(exportResult.response.status, 200);
  assert.equal(exportResult.body.length, 1);
  assert.equal(exportResult.body[0].service_request_id, issueId);
  assert.equal(exportResult.body[0].service_code, "311-RD-POT");
  assert.equal(exportResult.body[0].media_gallery.length, 2);
  assert.equal(exportResult.body[0].location_confidence, "site_confirmed");

  const demoLoad = await api("/api/demo/load", {
    method: "POST",
    body: JSON.stringify({ role: "authority" })
  });
  assert.equal(demoLoad.response.status, 200, demoLoad.body?.error);
  assert.equal(demoLoad.body.user.role, "authority");
  assert.equal(demoLoad.body.issueCount, 3);
  assert.ok(demoLoad.body.demoUsers.some(user => user.email === "citizen@demo.nivaran.local"));
  assert.ok(demoLoad.body.demoUsers.some(user => user.email === "authority@demo.nivaran.local"));

  const demoIssues = await api("/api/issues");
  assert.equal(demoIssues.response.status, 200);
  assert.ok(demoIssues.body.some(issue => issue.id === "demo-issue-pothole-cluster"));
  assert.ok(demoIssues.body.some(issue => issue.status === "resolved"));
});
