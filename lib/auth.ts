import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { batch, first, stmt } from "@/lib/db";

// Akun admin disimpan di D1 (tabel admins). Password di-hash PBKDF2-SHA256,
// sesi login berupa token acak di cookie; yang disimpan di D1 hanya hash-nya.

const COOKIE = "savwa_session";
const MAX_AGE = 60 * 60 * 24 * 30; // 30 hari
const ITER = 100_000;

export type Admin = {
  id: number;
  name: string;
  email: string;
  role: "owner" | "admin";
  status: "pending" | "active";
  created_at: string;
  last_login_at: string | null;
};

const enc = new TextEncoder();
const hex = (buf: ArrayBuffer | Uint8Array) =>
  Array.from(buf instanceof Uint8Array ? buf : new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
const randomHex = (n: number) => hex(crypto.getRandomValues(new Uint8Array(n)));
const sha256 = async (s: string) => hex(await crypto.subtle.digest("SHA-256", enc.encode(s)));

async function pbkdf2(password: string, salt: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: enc.encode(salt), iterations: ITER },
    key,
    256,
  );
  return hex(bits);
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

export const normEmail = (e: string) => e.trim().toLowerCase();
export const validEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) && e.length <= 120;
export const PASSWORD_MIN = 8;

export async function hashPassword(password: string) {
  const salt = randomHex(16);
  return { salt, hash: await pbkdf2(password, salt) };
}

export async function adminCount(): Promise<number> {
  const r = await first<{ c: number }>("SELECT COUNT(*) c FROM admins");
  return r?.c ?? 0;
}

/** Daftar akun baru. Akun pertama otomatis jadi pemilik & aktif; berikutnya menunggu persetujuan. */
export async function register(name: string, email: string, password: string) {
  const { salt, hash } = await hashPassword(password);
  const isFirst = (await adminCount()) === 0;
  await stmt(
    `INSERT INTO admins (name, email, pw_hash, pw_salt, role, status)
     VALUES (?, ?, ?, ?, ?, ?)`,
    name,
    email,
    hash,
    salt,
    isFirst ? "owner" : "admin",
    isFirst ? "active" : "pending",
  ).run();
  const row = await first<{ id: number }>("SELECT id FROM admins WHERE email = ?", email);
  if (isFirst && row) await startSession(row.id);
  return { owner: isFirst };
}

export async function verifyPassword(adminId: number, password: string): Promise<boolean> {
  const row = await first<{ pw_hash: string; pw_salt: string }>(
    "SELECT pw_hash, pw_salt FROM admins WHERE id = ?",
    adminId,
  );
  if (!row) return false;
  return safeEqual(await pbkdf2(password, row.pw_salt), row.pw_hash);
}

export type LoginResult = "ok" | "wrong" | "pending";

export async function login(email: string, password: string): Promise<LoginResult> {
  const row = await first<{ id: number; pw_hash: string; pw_salt: string; status: string }>(
    "SELECT id, pw_hash, pw_salt, status FROM admins WHERE email = ?",
    normEmail(email),
  );
  // tetap hitung hash meski email tidak ada, supaya waktu respons tidak membocorkan akun
  const calc = await pbkdf2(password, row?.pw_salt ?? "tidak-ada");
  if (!row || !safeEqual(calc, row.pw_hash)) return "wrong";
  if (row.status !== "active") return "pending";
  await startSession(row.id);
  return "ok";
}

async function startSession(adminId: number) {
  const token = randomHex(32);
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE;
  await batch([
    stmt("INSERT INTO sessions (id, admin_id, expires_at) VALUES (?, ?, ?)", await sha256(token), adminId, exp),
    stmt("UPDATE admins SET last_login_at = datetime('now') WHERE id = ?", adminId),
    stmt("DELETE FROM sessions WHERE expires_at < ?", Math.floor(Date.now() / 1000)),
  ]);
  const jar = await cookies();
  jar.set(COOKIE, token, { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: MAX_AGE });
}

async function currentSessionId(): Promise<string | null> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  return token && /^[0-9a-f]{64}$/.test(token) ? sha256(token) : null;
}

export async function logout() {
  const sid = await currentSessionId();
  if (sid) await stmt("DELETE FROM sessions WHERE id = ?", sid).run();
  const jar = await cookies();
  jar.delete(COOKIE);
}

/** Hapus semua sesi lain milik admin ini (dipakai setelah ganti password). */
export async function endOtherSessions(adminId: number) {
  const sid = (await currentSessionId()) ?? "";
  await stmt("DELETE FROM sessions WHERE admin_id = ? AND id != ?", adminId, sid).run();
}

export async function currentAdmin(): Promise<Admin | null> {
  const sid = await currentSessionId();
  if (!sid) return null;
  return first<Admin>(
    `SELECT a.id, a.name, a.email, a.role, a.status, a.created_at, a.last_login_at
     FROM sessions s JOIN admins a ON a.id = s.admin_id
     WHERE s.id = ? AND s.expires_at > ? AND a.status = 'active'`,
    sid,
    Math.floor(Date.now() / 1000),
  );
}

export async function requireAuth(): Promise<Admin> {
  const a = await currentAdmin();
  if (!a) redirect("/admin/login");
  return a;
}
