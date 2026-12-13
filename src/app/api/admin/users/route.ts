import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const service = process.env.SUPABASE_SERVICE_ROLE_KEY;
const describeError = (error: { message: string; details?: string | null; hint?: string | null; code?: string | null }) => [error.message, error.details, error.hint, error.code].filter(Boolean).join(" — ");

async function adminFor(request: NextRequest) {
  const token = request.headers.get("authorization")?.replace("Bearer ", "");
  if (!url || !anon || !service || !token) return null;
  const client = createClient(url, anon);
  const { data: { user } } = await client.auth.getUser(token);
  if (!user) return null;
  if (user.app_metadata?.role !== "admin") return null;
  const admin = createClient(url, service, { auth: { autoRefreshToken: false, persistSession: false } });
  return admin;
}

export async function GET(request: NextRequest) {
  if (!url || !anon || !service) return NextResponse.json({ error: "Admin server is not configured. Add SUPABASE_SERVICE_ROLE_KEY in Vercel, then redeploy." }, { status: 503 });
  const admin = await adminFor(request);
  if (!admin) return NextResponse.json({ error: "Not authorized" }, { status: 403 });
  const { data, error } = await admin.from("profiles").select("id,email,first_name,last_name,role,created_at").order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: describeError(error) }, { status: 400 });
  return NextResponse.json({ users: data });
}

export async function PATCH(request: NextRequest) {
  if (!url || !anon || !service) return NextResponse.json({ error: "Admin server is not configured. Add SUPABASE_SERVICE_ROLE_KEY in Vercel, then redeploy." }, { status: 503 });
  const admin = await adminFor(request);
  if (!admin) return NextResponse.json({ error: "Not authorized" }, { status: 403 });
  const { id, first_name, last_name, role } = await request.json();
  if (!id || !["user", "admin"].includes(role)) return NextResponse.json({ error: "Invalid user data" }, { status: 400 });
  const { error } = await admin.from("profiles").update({ first_name, last_name, role, updated_at: new Date().toISOString() }).eq("id", id);
  if (error) return NextResponse.json({ error: describeError(error) }, { status: 400 });
  const { error: authError } = await admin.auth.admin.updateUserById(id, { user_metadata: { first_name, last_name } });
  if (authError) return NextResponse.json({ error: `Profile saved, but auth profile could not update: ${authError.message}` }, { status: 400 });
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
