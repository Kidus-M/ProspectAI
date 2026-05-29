"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Briefcase, FileText, MessageSquare, Send, Users } from "lucide-react";

const items = [
  { href: "/dashboard", label: "Analytics", icon: BarChart3 },
  { href: "/offerings", label: "Offerings", icon: Briefcase },
  { href: "/prompts", label: "Prompts", icon: FileText },
  { href: "/prospects", label: "Prospects", icon: Users },
  { href: "/compose", label: "Compose", icon: Send },
  { href: "/conversations", label: "Conversations", icon: MessageSquare }
];

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="sidebar">
      <Link href="/dashboard" className="brand">
        <span className="brand-mark">P</span>
        <span>ProspectAI</span>
      </Link>
      <nav className="nav">
        {items.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link key={item.href} href={item.href} className={active ? "active" : ""}>
              <Icon size={18} />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
