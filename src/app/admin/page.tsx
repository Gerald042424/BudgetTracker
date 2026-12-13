"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type ManagedUser = { id: string; email: string; first_name: string | null; last_name: string | null; role: "user" | "admin"; created_at: string };

export default function AdminPage() {
  const [users, setUsers] = useState<ManagedUser[]>([]); const [status, setStatus] = useState("Loading users…"); const [me, setMe] = useState("");
  async function request(method = "GET", body?: unknown) { const { data } = await supabase!.auth.getSession(); return fetch("/api/admin/users", { method, headers: { "Content-Type": "application/json", Authorization: `Bearer ${data.session?.access_token ?? ""}` }, body: body ? JSON.stringify(body) : undefined }); }
  async function load() { if (!supabase) return; const { data: { user } } = await supabase.auth.getUser(); if (!user) return setStatus("Sign in with an admin account."); setMe(user.id); const response = await request(); const payload = await response.json(); if (!response.ok) return setStatus(payload.error === "Not authorized" ? "This account is not an admin." : payload.error); setUsers(payload.users); setStatus(""); }
  useEffect(() => { void load(); }, []);
  async function save(user: ManagedUser) { const response = await request("PATCH", user); if (!response.ok) { const payload = await response.json(); return setStatus(payload.error); } setStatus("User updated."); void load(); }
  async function remove(user: ManagedUser) { if (user.id === me || !window.confirm(`Delete ${user.email}? This cannot be undone.`)) return; const response = await request("DELETE", { id: user.id }); if (!response.ok) { const payload = await response.json(); return setStatus(payload.error); } setStatus("User deleted."); void load(); }
  async function logout() { await supabase?.auth.signOut(); window.location.assign("/"); }
  return <main className="admin-shell"><header className="admin-header"><a href="/admin" className="brand"><span className="brand-mark">P</span>Pondo</a><button className="admin-logout" onClick={() => void logout()}>Log out</button></header><section className="admin-intro"><p>Admin</p><h1>People using Pondo.</h1><span>Review, update, or remove accounts.</span></section>{status && <p className="admin-status">{status}</p>}<section className="admin-table">{users.map(user => <article key={user.id} className="admin-user"><div><b>{[user.first_name, user.last_name].filter(Boolean).join(" ") || "No name"}</b><span>{user.email}</span></div><input defaultValue={user.first_name ?? ""} aria-label="First name" onBlur={e => { user.first_name = e.target.value; }}/><input defaultValue={user.last_name ?? ""} aria-label="Last name" onBlur={e => { user.last_name = e.target.value; }}/><select defaultValue={user.role} onChange={e => { user.role = e.target.value as "user" | "admin"; }}><option value="user">User</option><option value="admin">Admin</option></select><button onClick={() => void save(user)}>Save</button><button className="admin-delete" disabled={user.id === me} onClick={() => void remove(user)}>Delete</button></article>)}</section></main>;
}
