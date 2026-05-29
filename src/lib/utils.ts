import { clsx, type ClassValue } from "clsx";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function truncate(value: string | null | undefined, length = 160) {
  if (!value) return "";
  return value.length > length ? `${value.slice(0, length - 1)}...` : value;
}

export function initials(name: string | null | undefined) {
  return (name ?? "PA")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function jsonError(message: string, status = 400) {
  return Response.json({ error: message }, { status });
}

export function requireEnv(name: string) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is required. Add it to .env.local.`);
  }
  return value;
}

export function cleanMarkdown(input: string) {
  return input
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]+$/gm, "")
    .trim();
}

export const defaultPrompt = `Write a concise, human outreach message that references concrete context about the prospect, connects it to the offering, and avoids hype. Keep it under 140 words unless the user asks otherwise.`;
