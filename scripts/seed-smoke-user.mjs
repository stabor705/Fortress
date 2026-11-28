import { URL } from "node:url";

const url = new URL(process.env.SUPABASE_URL ?? "");
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
const publicKey = process.env.SUPABASE_KEY;
const email = process.env.SMOKE_EMAIL;
const password = process.env.SMOKE_PASSWORD;

if (url.protocol !== "http:" || !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)) {
  throw new Error("Smoke accounts may only be provisioned in local Supabase.");
}
if (!key || !publicKey || !email || !password) {
  throw new Error("Local Supabase keys and smoke account credentials are required.");
}

const signup = await fetch(new URL("/auth/v1/signup", url), {
  method: "POST",
  headers: {
    apikey: publicKey,
    Authorization: `Bearer ${publicKey}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ email: `signup-check-${Date.now()}@example.com`, password }),
});
const signupResult = await signup.json();
if (signup.ok || (signupResult.error_code ?? signupResult.code) !== "signup_disabled") {
  throw new Error(`Local Supabase did not reject public signup as disabled (HTTP ${signup.status}).`);
}

const response = await fetch(new URL("/auth/v1/admin/users", url), {
  method: "POST",
  headers: {
    apikey: key,
    Authorization: `Bearer ${key}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ email, password, email_confirm: true }),
});

if (!response.ok) {
  throw new Error(`Could not provision local smoke account (HTTP ${response.status}).`);
}
console.log("Local smoke account provisioned.");
