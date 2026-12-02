import { env } from "cloudflare:workers";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE = "savwa_admin";
const MAX_AGE = 60 * 60 * 24 * 30; // 30 hari

const enc = new TextEncoder();

function getPassword(): string | null {
  const p = (env as unknown as { ADMIN_PASSWORD?: string }).ADMIN_PASSWORD;
  return p && p.length >= 8 ? p : null;
}

async function hmac(message: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode("savwa-session:" + secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

export async function login(password: string): Promise<boolean> {
  const secret = getPassword();
  if (!secret) return false;
  // bandingkan lewat HMAC supaya waktu proses tidak membocorkan isi password
  const [a, b] = await Promise.all([
    hmac("pw:" + password, secret),
    hmac("pw:" + secret, secret),
  ]);
  if (!safeEqual(a, b)) return false;
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE;
  const sig = await hmac("exp:" + exp, secret);
  const jar = await cookies();
  jar.set(COOKIE, `${exp}.${sig}`, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
  return true;
}

export async function logout() {
  const jar = await cookies();
  jar.delete(COOKIE);
}

export async function isAuthed(): Promise<boolean> {
  const secret = getPassword();
  if (!secret) return false;
  const jar = await cookies();
  const v = jar.get(COOKIE)?.value;
  if (!v) return false;
  const [exp, sig] = v.split(".");
  if (!exp || !sig) return false;
  if (Number(exp) < Math.floor(Date.now() / 1000)) return false;
  return safeEqual(sig, await hmac("exp:" + exp, secret));
}

export async function requireAuth() {
  if (!(await isAuthed())) redirect("/admin/login");
}

export const authConfigured = () => getPassword() !== null;
