"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, ApiError } from "@/lib/client";
import { sfx } from "@/lib/fx";
import { useT } from "./AppProvider";
import { useToast } from "./Toast";
export function FollowButton({ name, following }: { name: string; following: boolean }) {
  const { t } = useT();
  const router = useRouter();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  return (
    <button className={following ? "btn ghost small" : "btn small"} disabled={busy} onClick={async () => {
      setBusy(true);
      try { await api.friends({ action: following ? "unfollow" : "follow", name }); sfx.reward(); router.refresh(); }
      catch (e) { toast(e instanceof ApiError ? e.message : String(e)); }
      setBusy(false);
    }}>{following ? t("✓ Following", "✓ Suivi") : t("+ Follow", "+ Suivre")}</button>
  );
}
