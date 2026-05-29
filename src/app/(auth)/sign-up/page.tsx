"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function SignUpPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    const result = await authClient.signUp.email({ name, email, password });
    setLoading(false);
    if (result.error) {
      setMessage(result.error.message || "Could not create account.");
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <form className="auth-card stack" onSubmit={submit}>
      <div>
        <div className="brand" style={{ marginBottom: 18 }}>
          <span className="brand-mark">P</span>
          <span>ProspectAI</span>
        </div>
        <h1>Create account</h1>
        <p className="muted">Start building personalized outreach workflows.</p>
      </div>
      <label className="label">
        Name
        <Input value={name} onChange={(event) => setName(event.target.value)} required />
      </label>
      <label className="label">
        Email
        <Input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
      </label>
      <label className="label">
        Password
        <Input type="password" minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} required />
      </label>
      <Button disabled={loading}>
        {loading ? "Creating..." : "Create account"}
        <ArrowRight size={16} />
      </Button>
      <p className="muted">
        Already have an account? <Link href="/sign-in">Sign in</Link>
      </p>
      {message ? <p className="toast">{message}</p> : null}
    </form>
  );
}
