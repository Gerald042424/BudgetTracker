import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const service = process.env.SUPABASE_SERVICE_ROLE_KEY;

async function adminFor(request: NextRequest) {
  const token = request.headers.get("authorization")?.replace("Bearer ", "");
  if (!url || !anon || !service || !token) return null;
  const client = createClient(url, anon);
  const { data: { user } } = await client.auth.getUser(token);
  if (!user) return null;
  const roleResponse = await fetch(`${url}/rest/v1/profiles?id=eq.${user.id}&select=role`, { headers: { apikey: anon, Authorization: `Bearer ${token}` }, cache: "no-store" });
  const profiles = roleResponse.ok ? await roleResponse.json() as { role: string }[] : [];
  if (profiles[0]?.role !== "admin") return null;
  const admin = createClient(url, service, { auth: { autoRefreshToken: false, persistSession: false } });
  return admin;
}

export async function GET(request: NextRequest) {
  if (!url || !anon || !service) return NextResponse.json({ error: "Admin server is not configured. Add SUPABASE_SERVICE_ROLE_KEY in Vercel, then redeploy." }, { status: 503 });
  const admin = await adminFor(request);
  if (!admin) return NextResponse.json({ error: "Not authorized" }, { status: 403 });
  const { data, error } = await admin.from("profiles").select("id,email,first_name,full_name,role,created_at").order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ users: data });
}

export async function PATCH(request: NextRequest) {
  if (!url || !anon || !service) return NextResponse.json({ error: "Admin server is not configured. Add SUPABASE_SERVICE_ROLE_KEY in Vercel, then redeploy." }, { status: 503 });
  const admin = await adminFor(request);
  if (!admin) return NextResponse.json({ error: "Not authorized" }, { status: 403 });
  const { id, first_name, full_name, role } = await request.json();
  if (!id || !["user", "admin"].includes(role)) return NextResponse.json({ error: "Invalid user data" }, { status: 400 });
  const { error } = await admin.from("profiles").update({ first_name, full_name, role, updated_at: new Date().toISOString() }).eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  await admin.auth.admin.updateUserById(id, { user_metadata: { first_name, full_name } });
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: NextRequest) {
  if (!url || !anon || !service) return NextResponse.json({ error: "Admin server is not configured. Add SUPABASE_SERVICE_ROLE_KEY in Vercel, then redeploy." }, { status: 503 });
  const admin = await adminFor(request);
  if (!admin) return NextResponse.json({ error: "Not authorized" }, { status: 403 });
  const { id } = await request.json();
  if (!id) return NextResponse.json({ error: "Missing user id" }, { status: 400 });
  const { error } = await admin.auth.admin.deleteUser(id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
