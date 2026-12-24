// Confere o ID token do Firebase Auth (RS256) sem SDK: assinatura, projeto, emissor e validade.
const PROJECT = "vence-73b74";
const JWKS = "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";
let cache = { at: 0, keys: [] };
const bytes = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const part = (s) => JSON.parse(new TextDecoder().decode(bytes(s)));

async function googleKeys() {
  if (Date.now() - cache.at > 36e5) cache = { at: Date.now(), keys: (await (await fetch(JWKS)).json()).keys };
  return cache.keys;
}

export async function verify(token, getKeys = googleKeys, now = Date.now() / 1000) {
  try {
    const [h, p, s] = String(token).split(".");
    const head = part(h), body = part(p);
    if (head.alg !== "RS256" || body.aud !== PROJECT || body.iss !== `https://securetoken.google.com/${PROJECT}`) return null;
    if (!(body.exp > now) || !(body.iat <= now + 60) || !body.sub) return null;
    const jwk = (await getKeys()).find((k) => k.kid === head.kid);
    if (!jwk) return null;
    const key = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
    const ok = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, bytes(s), new TextEncoder().encode(`${h}.${p}`));
    return ok ? { uid: body.sub, email: body.email || "", verified: body.email_verified === true } : null;
  } catch { return null; }
}
