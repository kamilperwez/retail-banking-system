"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Shell } from "../../components/Shell";
import { isSignedIn } from "../../lib/auth";

export default function ConsoleLayout({ children }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!isSignedIn()) router.replace("/login");
    else setOpen(true);
  }, [router]);

  if (!open) return <p className="gate">Opening the branch…</p>;
  return <Shell>{children}</Shell>;
}
