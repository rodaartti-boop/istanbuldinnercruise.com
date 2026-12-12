/* Minimal iyzico client (Checkout Form), no SDK.
   Keys come from Netlify environment variables, never from the site files:
     IYZICO_API_KEY, IYZICO_SECRET_KEY
     IYZICO_BASE_URL  optional; sandbox by default. Live: https://api.iyzipay.com */
import { createHmac, randomBytes } from "node:crypto";

export const SANDBOX = "https://sandbox-api.iyzipay.com";

export function keys(env = process.env) {
  const apiKey = env.IYZICO_API_KEY, secretKey = env.IYZICO_SECRET_KEY;
  if (!apiKey || !secretKey) return null;
  return { apiKey, secretKey, baseUrl: (env.IYZICO_BASE_URL || SANDBOX).replace(/\/+$/, "") };
}

/* IYZWSv2: HMAC-SHA256(randomKey + uri path + body, secretKey) in hex, then base64 of
   "apiKey:...&randomKey:...&signature:..." */
export function authHeader(k, path, body, rnd) {
  const signature = createHmac("sha256", k.secretKey).update(rnd + path + body).digest("hex");
  return "IYZWSv2 " + Buffer.from(`apiKey:${k.apiKey}&randomKey:${rnd}&signature:${signature}`).toString("base64");
}

export async function call(k, path, data, fetchFn = fetch) {
  const body = JSON.stringify(data);
  const rnd = Date.now() + randomBytes(4).toString("hex");
  const r = await fetchFn(k.baseUrl + path, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json", Authorization: authHeader(k, path, body, rnd), "x-iyzi-rnd": rnd },
    body
  });
  const text = await r.text();
  try { return JSON.parse(text); } catch (e) { return { status: "failure", errorMessage: `HTTP ${r.status}` }; }
}

export const initialize = (k, data, f) => call(k, "/payment/iyzipos/checkoutform/initialize/auth/ecom", data, f);
export const retrieve = (k, data, f) => call(k, "/payment/iyzipos/checkoutform/auth/ecom/detail", data, f);

/* iyzico wants amounts as strings like "60.0" or "61.25". */
export const money = n => { const s = (Math.round(n * 100) / 100).toString(); return s.includes(".") ? s : s + ".0"; };
