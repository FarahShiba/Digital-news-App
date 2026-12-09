const test = require("node:test");
const assert = require("node:assert/strict");
const { randomBytes } = require("node:crypto");
const { allowAdminRequest } = require("../config/admin");

test("private API access and write origins", () => {
  const original = process.env.NEWS_ADMIN_PASSWORD;
  const password = randomBytes(32).toString("hex");
  const auth = { authorization: "Basic " + Buffer.from("admin:" + password).toString("base64") };
  function invoke(method, headers) {
    const res = {
      statusCode: 200, headers: {},
      setHeader(name, value) { this.headers[name] = value; },
      status(code) { this.statusCode = code; return this; },
      json() {}
    };
    const allowed = allowAdminRequest({
      method, headers: { host: "localhost:3011", ...headers }, socket: {}
    }, res);
    return { allowed, status: res.statusCode, headers: res.headers };
  }
  try {
    delete process.env.NEWS_ADMIN_PASSWORD;
    assert.equal(invoke("GET", {}).status, 503);
    process.env.NEWS_ADMIN_PASSWORD = password;
    for (const method of ["GET", "HEAD", "POST", "PUT", "DELETE"]) {
      const missing = invoke(method, {});
      assert.equal(missing.allowed, false);
      assert.equal(missing.status, 401);
      assert.match(missing.headers["Cache-Control"], /no-store/);
      assert.equal(invoke(method, { authorization: "Basic invalid" }).allowed, false);
      assert.equal(invoke(method, auth).allowed, true);
    }
    assert.equal(invoke("PUT", { ...auth, origin: "http://localhost:3011" }).allowed, true);
    assert.equal(invoke("PUT", { ...auth, origin: "https://example.invalid" }).status, 403);
    assert.equal(invoke("DELETE", { ...auth, "sec-fetch-site": "cross-site" }).status, 403);
  } finally {
    if (original === undefined) delete process.env.NEWS_ADMIN_PASSWORD;
    else process.env.NEWS_ADMIN_PASSWORD = original;
  }
});
