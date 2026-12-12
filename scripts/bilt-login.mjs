// One-time Bilt Member MCP sign-in (OAuth 2.1 PKCE, public client).
// Opens the browser, catches the redirect on localhost:45454/callback,
// saves tokens to .bilt-token.json (git-ignored), then lists MCP tools.
import http from "node:http";
import crypto from "node:crypto";
import fs from "node:fs";
import { exec } from "node:child_process";

const AUTH = "https://www.bilt.com/realms/BILT/protocol/openid-connect/auth";
const TOKEN = "https://www.bilt.com/realms/BILT/protocol/openid-connect/token";
const CLIENT_ID = "hackathon-connector";
const REDIRECT = "http://localhost:45454/callback";
const MCP = "https://mcp.bilt.com/mcp";

const b64 = (b) => b.toString("base64url");
const verifier = b64(crypto.randomBytes(32));
const challenge = b64(crypto.createHash("sha256").update(verifier).digest());
const state = b64(crypto.randomBytes(12));

const url = `${AUTH}?${new URLSearchParams({
  response_type: "code", client_id: CLIENT_ID, redirect_uri: REDIRECT,
  scope: "member:account:manage openid offline_access", state,
  code_challenge: challenge, code_challenge_method: "S256", resource: MCP,
})}`;

const code = await new Promise((resolve, reject) => {
  const srv = http.createServer((req, res) => {
    const u = new URL(req.url, REDIRECT);
    if (u.pathname !== "/callback") { res.end(); return; }
    res.setHeader("content-type", "text/html");
    if (u.searchParams.get("state") !== state || !u.searchParams.get("code")) {
      res.end("<h2>Sign-in failed. You can close this tab.</h2>");
      srv.close(); reject(new Error(u.searchParams.get("error_description") || u.searchParams.get("error") || "bad state"));
      return;
    }
    res.end("<h2>Signed in to Bilt. You can close this tab.</h2>");
    srv.close(); resolve(u.searchParams.get("code"));
  }).listen(45454, () => { console.log("Opening Bilt sign-in…"); exec(`open "${url}"`); });
  setTimeout(() => { srv.close(); reject(new Error("timed out after 10 min")); }, 600000);
});

const tok = await (await fetch(TOKEN, {
  method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" },
  body: new URLSearchParams({ grant_type: "authorization_code", code, redirect_uri: REDIRECT, client_id: CLIENT_ID, code_verifier: verifier }),
})).json();
if (!tok.access_token) throw new Error("token exchange failed: " + JSON.stringify(tok));
fs.writeFileSync(".bilt-token.json", JSON.stringify({ ...tok, obtained_at: Date.now() }, null, 1), { mode: 0o600 });
console.log("token ok; expires_in", tok.expires_in, "refresh:", !!tok.refresh_token, "refresh_expires_in", tok.refresh_expires_in);

let sid;
async function rpc(method, params, id) {
  const r = await fetch(MCP, {
    method: "POST",
    headers: { authorization: `Bearer ${tok.access_token}`, "content-type": "application/json", accept: "application/json, text/event-stream", ...(sid ? { "mcp-session-id": sid } : {}) },
    body: JSON.stringify({ jsonrpc: "2.0", method, params, ...(id ? { id } : {}) }),
  });
  sid = r.headers.get("mcp-session-id") || sid;
  const t = await r.text();
  const line = t.split("\n").find((l) => l.startsWith("data:"));
  return line ? JSON.parse(line.slice(5)) : t ? JSON.parse(t) : null;
}
const init = await rpc("initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "rental-finder", version: "0.1" } }, 1);
console.log("server:", JSON.stringify(init?.result?.serverInfo));
await rpc("notifications/initialized", {});
const tools = await rpc("tools/list", {}, 2);
fs.writeFileSync("docs/bilt-mcp-tools.json", JSON.stringify(tools?.result?.tools ?? tools, null, 1));
for (const t of tools?.result?.tools ?? []) console.log("-", t.name, "|", (t.description || "").slice(0, 110).replace(/\n/g, " "));
