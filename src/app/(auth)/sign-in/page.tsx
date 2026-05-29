"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    const result = await authClient.signIn.email({ email, password });
    setLoading(false);
    if (result.error) {
      setMessage(result.error.message || "Could not sign in.");
      return;
    }
    const callbackUrl = new URLSearchParams(window.location.search).get("callbackUrl");
    router.push(callbackUrl || "/dashboard");
    router.refresh();
  }

  return (
    <form className="auth-card stack" onSubmit={submit}>
      <div>
        <div className="brand" style={{ marginBottom: 18 }}>
          <span className="brand-mark">P</span>
          <span>ProspectAI</span>
        </div>
        <h1>Sign in</h1>
        <p className="muted">Return to your outreach workspace.</p>
      </div>
      <label className="label">
        Email
        <Input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
      </label>
      <label className="label">
        Password
        <Input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required />
      </label>
      <Button disabled={loading}>
        {loading ? "Signing in..." : "Sign in"}
        <ArrowRight size={16} />
      </Button>
      <p className="muted">
        New here? <Link href="/sign-up">Create an account</Link>
      </p>
      {message ? <p className="toast">{message}</p> : null}
    </form>
  );
}
