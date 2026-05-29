"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";

export function Topbar() {
  const router = useRouter();
  async function signOut() {
    await authClient.signOut();
    router.push("/sign-in");
    router.refresh();
  }

  return (
    <header className="topbar">
      <div>
        <strong>Outreach workspace</strong>
        <p className="muted" style={{ margin: 0, fontSize: 13 }}>
          Research, compose, reply, and measure.
        </p>
      </div>
      <Button className="secondary" onClick={signOut}>
        <LogOut size={16} />
        Sign out
      </Button>
    </header>
  );
}
