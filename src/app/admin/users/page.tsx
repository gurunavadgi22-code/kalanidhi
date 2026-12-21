"use client";

import { useEffect, useState } from "react";
import { AdminPortalLayout } from "@/components/AdminPortalNav";
import type { PublicProfile } from "@/lib/types-v2";

export default function AdminUsersPage() {
  const [profiles, setProfiles] = useState<PublicProfile[]>([]);
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    password: "",
    role: "coordinator",
  });
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const load = async () => {
    const res = await fetch("/api/v2/admin/overview", { cache: "no-store" });
    if (res.ok) {
      const d = (await res.json()) as { profiles?: PublicProfile[] };
      setProfiles(d.profiles || []);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const provision = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    setErr("");
    const res = await fetch("/api/v2/admin/provision-user", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const d = (await res.json()) as { error?: string };
    if (!res.ok) setErr(d.error || "Could not provision account.");
    else {
      setMsg(`${form.role} account created securely.`);
      setForm({ full_name: "", email: "", phone: "", password: "", role: "coordinator" });
      await load();
    }
  };

  return (
    <AdminPortalLayout title="User Management & Provisioning" subtitle="Only authorized admins can create Coordinator or Admin accounts.">
      <form onSubmit={provision} className="grid grid-cols-1 gap-3 rounded-3xl border border-[#E5DACA] bg-white p-5 shadow-sm sm:grid-cols-3">
        {err && <p role="alert" className="text-sm font-semibold text-red-700 sm:col-span-3">{err}</p>}
        {msg && <p className="text-sm font-semibold text-[#2C5E3B] sm:col-span-3">{msg}</p>}
        <input required placeholder="Full Name" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="min-h-11 rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-3" />
        <input required type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="min-h-11 rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-3" />
        <input required placeholder="Mobile (+91)" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="min-h-11 rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-3" />
        <input required type="password" placeholder="Initial password (8+)" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="min-h-11 rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-3" />
        <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="min-h-11 rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-3 font-semibold">
          <option value="coordinator">Coordinator</option>
          <option value="admin">Admin</option>
          <option value="artisan">Artisan</option>
          <option value="customer">Customer</option>
        </select>
        <button type="submit" className="min-h-11 rounded-full bg-[#1F3A5F] px-5 text-sm font-bold text-white">Provision Account</button>
      </form>

      <div className="overflow-x-auto rounded-3xl border border-[#E5DACA] bg-white shadow-sm">
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead className="border-b border-[#E5DACA] bg-[#FAF6F0] text-xs font-bold uppercase text-[#685547]">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Phone</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFE5D8]">
            {profiles.map((p) => (
              <tr key={p.id} className="even:bg-[#FAF6F0]/40">
                <td className="px-4 py-3 font-semibold">{p.full_name}</td>
                <td className="px-4 py-3 font-mono text-xs">{p.phone}</td>
                <td className="px-4 py-3 text-xs">{p.email || "—"}</td>
                <td className="px-4 py-3 capitalize font-bold">{p.role}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminPortalLayout>
  );
}
