import { URL } from "node:url";

const BASE_URL = process.env.BASE_URL ?? "http://localhost:4321";
const email = process.env.SMOKE_EMAIL;
const password = process.env.SMOKE_PASSWORD;
const baseUrl = new URL(BASE_URL);

if (baseUrl.protocol !== "http:" || !["localhost", "127.0.0.1", "[::1]"].includes(baseUrl.hostname)) {
  throw new Error("Smoke tests must run against a local server, never a production deployment.");
}
if (!email || !password) {
  throw new Error("Set SMOKE_EMAIL and SMOKE_PASSWORD for a pre-provisioned disposable test account.");
}

const jar = new Map();

function cookieHeader() {
  return [...jar.entries()].map(([k, v]) => `${k}=${v}`).join("; ");
}

function storeCookies(response) {
  for (const raw of response.headers.getSetCookie()) {
    const [pair, ...attrs] = raw.split(";");
    const [name, ...rest] = pair.split("=");
    const expired = attrs.some((a) => /max-age=0/i.test(a.trim()));
    if (expired) jar.delete(name.trim());
    else jar.set(name.trim(), rest.join("="));
  }
}

async function request(path, { method = "GET", form } = {}) {
  const response = await fetch(BASE_URL + path, {
    method,
    redirect: "manual",
    headers: {
      Cookie: cookieHeader(),
      Origin: BASE_URL,
      ...(form ? { "Content-Type": "application/x-www-form-urlencoded" } : {}),
    },
    body: form ? new URLSearchParams(form).toString() : undefined,
  });
  storeCookies(response);
  return {
    status: response.status,
    location: response.headers.get("location") ?? "",
    cacheControl: response.headers.get("cache-control"),
    body: await response.text(),
  };
}

const steps = [
  ["home renders without signup link", () => request("/"), { status: 200, absent: "/auth/signup" }],
  ["signup page removed", () => request("/auth/signup"), { status: 404 }],
  ["signup endpoint removed", () => request("/api/auth/signup", { method: "POST" }), { status: 404 }],
  [
    "dashboard redirects anonymous user",
    () => request("/dashboard"),
    { status: 302, location: "/auth/signin", cacheControl: "private, no-store" },
  ],
  ["signin page is not cacheable", () => request("/auth/signin"), { status: 200, cacheControl: "private, no-store" }],
  [
    "signin rejects wrong password",
    () => request("/api/auth/signin", { method: "POST", form: { email, password: "wrong" } }),
    { status: 302, locationPrefix: "/auth/signin?error=", cacheControl: "private, no-store" },
  ],
  [
    "signin accepts correct password",
    () => request("/api/auth/signin", { method: "POST", form: { email, password } }),
    { status: 302, location: "/", cacheControl: "private, no-store" },
  ],
  [
    "dashboard renders for signed-in user",
    () => request("/dashboard"),
    { status: 200, cacheControl: "private, no-store" },
  ],
  ["signed-in home is not cacheable", () => request("/"), { status: 200, cacheControl: "private, no-store" }],
  [
    "signout clears session",
    () => request("/api/auth/signout", { method: "POST" }),
    { status: 302, location: "/", cacheControl: "private, no-store" },
  ],
  [
    "dashboard redirects after signout",
    () => request("/dashboard"),
    { status: 302, location: "/auth/signin", cacheControl: "private, no-store" },
  ],
];

let failed = 0;
for (const [name, run, expected] of steps) {
  const actual = await run();
  const ok =
    actual.status === expected.status &&
    (expected.location === undefined || actual.location === expected.location) &&
    (expected.locationPrefix === undefined || actual.location.startsWith(expected.locationPrefix)) &&
    (expected.cacheControl === undefined || actual.cacheControl === expected.cacheControl) &&
    (expected.absent === undefined || !actual.body.includes(expected.absent));
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}  -> ${actual.status} ${actual.location}`);
  if (!ok) {
    failed++;
    console.log(`      expected ${expected.status} ${expected.location ?? expected.locationPrefix ?? ""}`);
    if (expected.cacheControl !== undefined && actual.cacheControl !== expected.cacheControl) {
      console.log(
        `      expected Cache-Control: ${expected.cacheControl}; received: ${actual.cacheControl ?? "(absent)"}`,
      );
    }
  }
}

console.log(failed ? `\n${failed} step(s) failed` : "\nAll smoke steps passed");
process.exit(failed ? 1 : 0);
