"use client";

import { useState } from "react";

export function useToast() {
  const [message, setMessage] = useState("");
  function toast(next: string) {
    setMessage(next);
    window.setTimeout(() => setMessage(""), 4000);
  }
  return { message, toast };
}
