"use client";

import { Eye } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "../../utils";
import ButtonCatto from "../Button/ButtonCatto";

export interface ImpersonationBannerCattoProps {
  /** The name (or email) of the user being viewed. */
  userName: string;
  /** Called when the admin taps Exit to stop impersonating. */
  onExit: () => void;
  /** Where the bar sits. Default: "top". */
  position?: "top" | "bottom";
  /**
   * Extra offset (px number or any CSS length) so the bar clears a fixed app
   * header (top) or bottom nav (bottom). Safe-area insets are added on top of
   * this automatically. Default: 0.
   */
  offset?: number | string;
  /** Exit button label. Default: "Exit". */
  exitLabel?: string;
  /** Override the message. Default: "Viewing as {userName}". */
  message?: ReactNode;
  className?: string;
}

/**
 * ImpersonationBannerCatto - a persistent bar shown on every page while an admin
 * is impersonating a user. Presentational only (props + callbacks; no auth
 * import). Fixed, full-width, safe-area aware, and sits below modals (z-40) but
 * above page content. Pair it with the `impersonation` support in
 * `@ccatto/react-auth`.
 */
export default function ImpersonationBannerCatto({
  userName,
  onExit,
  position = "top",
  offset = 0,
  exitLabel = "Exit",
  message,
  className,
}: ImpersonationBannerCattoProps) {
  const offsetCss = typeof offset === "number" ? `${offset}px` : offset;
  // Add the safe-area inset to the caller's offset on the anchored edge so the
  // bar never tucks under a notch / home indicator.
  const edge = position === "top" ? "top" : "bottom";
  const safeInset =
    position === "top"
      ? "env(safe-area-inset-top)"
      : "env(safe-area-inset-bottom)";

  return (
    <div
      role="status"
      aria-live="polite"
      style={{ [edge]: `calc(${offsetCss} + ${safeInset})` }}
      className={cn(
        "fixed inset-x-0 z-40 flex items-center justify-between gap-3",
        "border-b border-amber-300 bg-amber-100 px-4 py-2 text-amber-900 shadow-sm",
        "dark:border-amber-700 dark:bg-amber-950/90 dark:text-amber-100",
        position === "bottom" && "border-b-0 border-t",
        className,
      )}
    >
      <div className="flex min-w-0 items-center gap-2">
        <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="truncate text-sm font-medium">
          {message ?? (
            <>
              Viewing as <span className="font-semibold">{userName}</span>
            </>
          )}
        </span>
      </div>
      <ButtonCatto
        onClick={onExit}
        variant="secondary"
        size="small"
        width="fit"
        aria-label={`${exitLabel} impersonation`}
      >
        {exitLabel}
      </ButtonCatto>
    </div>
  );
}
