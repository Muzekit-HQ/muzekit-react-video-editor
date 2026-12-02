// Checks the session route without a key or network: the Muzekit API is stubbed.
import assert from "node:assert/strict";

process.env.MUZEKIT_SECRET_KEY ||= "mk_test_stub";
const realFetch = globalThis.fetch;
let sent;
globalThis.fetch = async (url, init) => {
  if (String(url).startsWith("https://api.muzekit.com/")) {
    sent = { url: String(url), init };
    return Response.json({ client_secret: "cs_stub" });
  }
  return realFetch(url, init);
};

const { default: app } = await import("../server/app.js");
const server = app.listen(0);
const { port } = server.address();
try {
  const res = await realFetch(`http://127.0.0.1:${port}/api/muzekit-session`, { method: "POST" });
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { client_secret: "cs_stub" });
  assert.equal(sent.url, "https://api.muzekit.com/v1/sessions");
  assert.match(sent.init.headers.Authorization, /^Bearer mk_test_/);
  assert.equal(JSON.parse(sent.init.body).user.id, "demo-user");
  console.log("ok: the session route answers a client secret");
} finally {
  server.close();
}
