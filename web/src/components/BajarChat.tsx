"use client";
import { useEffect } from "react";

export function BajarChat({ n }: { n: number }) {
  useEffect(() => { const el = document.getElementById("msgs"); if (el) el.scrollTop = el.scrollHeight; }, [n]);
  return null;
}
