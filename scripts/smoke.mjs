import { randomInt } from "node:crypto";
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

function warsawToday() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Warsaw",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const part = (type) => parts.find((item) => item.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

function nextCalendarDate(value) {
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + 1));
  return `${date.getUTCFullYear().toString().padStart(4, "0")}-${(date.getUTCMonth() + 1)
    .toString()
    .padStart(2, "0")}-${date.getUTCDate().toString().padStart(2, "0")}`;
}

const fixtureBase = randomInt(1_000_000_000, 1_100_000_000 - 3);
const firstCount = String(fixtureBase);
const secondCount = String(fixtureBase + 1);
const rejectedFractionalCount = `${fixtureBase + 2}.5`;
const rejectedFutureCount = String(fixtureBase + 3);
const fixtureDate = warsawToday();
const futureDate = nextCalendarDate(fixtureDate);

const steps = [
  ["home renders without signup link", () => request("/"), { status: 200, absent: ["/auth/signup"] }],
  ["signup page removed", () => request("/auth/signup"), { status: 404 }],
  ["signup endpoint removed", () => request("/api/auth/signup", { method: "POST" }), { status: 404 }],
  [
    "anonymous dashboard GET redirects without caching",
    () => request("/dashboard"),
    { status: 302, location: "/auth/signin", cacheControl: "private, no-store" },
  ],
  [
    "anonymous dashboard POST redirects without caching",
    () =>
      request("/dashboard", {
        method: "POST",
        form: { purchase_date: fixtureDate, bond_count: firstCount },
      }),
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
    { status: 200, cacheControl: "private, no-store", includes: ["EDO holdings", "Saved purchases"] },
  ],
  [
    "signed-in purchase is created without putting values in the URL",
    () =>
      request("/dashboard", {
        method: "POST",
        form: { purchase_date: fixtureDate, bond_count: firstCount },
      }),
    { status: 303, location: "/dashboard", cacheControl: "private, no-store" },
  ],
  [
    "second same-date purchase remains a separate row",
    () =>
      request("/dashboard", {
        method: "POST",
        form: { purchase_date: fixtureDate, bond_count: secondCount },
      }),
    { status: 303, location: "/dashboard", cacheControl: "private, no-store" },
  ],
  [
    "fractional count is rejected",
    () =>
      request("/dashboard", {
        method: "POST",
        form: { purchase_date: fixtureDate, bond_count: rejectedFractionalCount },
      }),
    { status: 400, cacheControl: "private, no-store", includes: ["whole number"] },
  ],
  [
    "future date is rejected",
    () =>
      request("/dashboard", {
        method: "POST",
        form: { purchase_date: futureDate, bond_count: rejectedFutureCount },
      }),
    { status: 400, cacheControl: "private, no-store", includes: ["later than today in Warsaw"] },
  ],
  [
    "saved purchases are separate and rejected rows are absent",
    () => request("/dashboard"),
    {
      status: 200,
      cacheControl: "private, no-store",
      includes: [fixtureDate, `${firstCount} EDO bonds`, `${secondCount} EDO bonds`],
      absent: [rejectedFractionalCount.split(".")[0], rejectedFutureCount],
    },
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
  [
    "signin accepts correct password after signout",
    () => request("/api/auth/signin", { method: "POST", form: { email, password } }),
    { status: 302, location: "/", cacheControl: "private, no-store" },
  ],
  [
    "same-date purchases remain available after reauthentication",
    () => request("/dashboard"),
    {
      status: 200,
      cacheControl: "private, no-store",
      includes: [fixtureDate, `${firstCount} EDO bonds`, `${secondCount} EDO bonds`],
      absent: [rejectedFractionalCount.split(".")[0], rejectedFutureCount],
    },
  ],
  [
    "final signout clears session",
    () => request("/api/auth/signout", { method: "POST" }),
    { status: 302, location: "/", cacheControl: "private, no-store" },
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
    (expected.includes === undefined || expected.includes.every((value) => actual.body.includes(value))) &&
    (expected.absent === undefined || expected.absent.every((value) => !actual.body.includes(value)));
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
