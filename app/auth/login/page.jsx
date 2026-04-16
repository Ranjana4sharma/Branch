"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthScreen } from "@/components/layout/AuthScreen";
import { GlassCard } from "@/components/ui/GlassCard";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/components/providers/AuthProvider";

export default function LoginPage() {
  const router = useRouter();
  const [next, setNext] = useState("/dashboard");
  const { refresh } = useAuth();

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    setNext(q.get("next") || "/dashboard");
  }, []);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed");
      await refresh();
      router.push(next);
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
          Sign in to continue to your dashboard.
        </p>
        <h1 className="mt-6 font-display text-2xl font-bold tracking-tight">
          Welcome back
        </h1>
        <form className="mt-6 space-y-4" onSubmit={submit}>
          <Input
            label="Email"
            type="email"
            autoComplete="email"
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
          {err && (
            <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-600 dark:text-red-300">
              {err}
            </p>
          )}
          <Button type="submit" className="w-full py-3 text-base" disabled={loading}>
            {loading ? "Signing in…" : "Sign in"}
          </Button>
        </form>
        <p className="mt-5 text-center text-sm text-slate-600 dark:text-slate-300">
          New here?{" "}
          <Link
            href="/auth/register"
            className="font-semibold text-violet-600 transition hover:text-violet-500 dark:text-violet-300"
          >
            Create an account
          </Link>
        </p>
      </GlassCard>
    </AuthScreen>
  );
}
