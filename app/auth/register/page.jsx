"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthScreen } from "@/components/layout/AuthScreen";
import { GlassCard } from "@/components/ui/GlassCard";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/components/providers/AuthProvider";

export default function RegisterPage() {
  const router = useRouter();
  const { refresh } = useAuth();
  const [branches, setBranches] = useState([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("student");
  const [branchName, setBranchName] = useState("");
  const [branchId, setBranchId] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [branchLoadMsg, setBranchLoadMsg] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const r = await fetch("/api/branch/list");
        const d = await r.json();
        if (cancelled) return;
        if (!r.ok) {
          setBranches([]);
          setBranchLoadMsg(
            d.hint ||
              d.error ||
              "Could not load branches. Check MongoDB Atlas Network Access (IP whitelist)."
          );
          return;
        }
        setBranchLoadMsg("");
        setBranches(d.branches || []);
      } catch {
        if (!cancelled) {
          setBranchLoadMsg("Could not reach the server or database.");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      const payload =
        role === "branch"
          ? { name, email, password, role, branchName }
          : role === "student"
            ? { name, email, password, role, branchId }
            : { name, email, password, role };
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Register failed");
      await refresh();
      router.push("/dashboard");
      router.refresh();
    } catch (ex) {
      setErr(ex.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthScreen>
      <GlassCard elevated className="shadow-glass-lg">
        <Link href="/" className="inline-flex font-display text-lg font-bold">
          <span className="text-gradient">Branch</span>
          <span className="text-slate-800 dark:text-white"> LMS</span>
        </Link>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Set up student, branch, or admin access in one flow.
        </p>
        <h1 className="mt-6 font-display text-2xl font-bold tracking-tight">
          Create your workspace
        </h1>
        {branchLoadMsg && (
          <p className="mt-4 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-950 dark:text-amber-100">
            {branchLoadMsg}
          </p>
        )}
        <form className="mt-6 space-y-4" onSubmit={submit}>
          <Input
            label="Full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <label className="block space-y-2">
            <span className="text-sm font-semibold tracking-tight text-slate-700 dark:text-slate-200">
              Role
            </span>
            <select
              className="field-control cursor-pointer"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="student">Student</option>
              <option value="branch">Branch</option>
              <option value="admin">Admin (only if none exists)</option>
            </select>
          </label>
          {role === "branch" && (
            <Input
              label="Institute / branch name"
              value={branchName}
              onChange={(e) => setBranchName(e.target.value)}
              required
            />
          )}
          {role === "student" && (
            <label className="block space-y-2">
              <span className="text-sm font-semibold tracking-tight text-slate-700 dark:text-slate-200">
                Your branch
              </span>
              <select
                className="field-control cursor-pointer"
                value={branchId}
                onChange={(e) => setBranchId(e.target.value)}
                required
              >
                <option value="">Select…</option>
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          {err && (
            <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-600 dark:text-red-300">
              {err}
            </p>
          )}
          <Button type="submit" className="w-full py-3 text-base" disabled={loading}>
            {loading ? "Creating…" : "Create account"}
          </Button>
        </form>
        <p className="mt-5 text-center text-sm text-slate-600 dark:text-slate-300">
          Already have an account?{" "}
          <Link
            href="/auth/login"
            className="font-semibold text-violet-600 transition hover:text-violet-500 dark:text-violet-300"
          >
            Log in
          </Link>
        </p>
      </GlassCard>
    </AuthScreen>
  );
}
