"use client";

import { Eye } from "lucide-react";
import { useId, useState } from "react";
import { cn } from "../../utils";
import ButtonCatto from "../Button/ButtonCatto";
import MellowModalCatto from "../Modal/MellowModalCatto";

export interface ViewAsUserButtonCattoProps {
  /** The user to impersonate (shown in the confirm step). */
  userName: string;
  /**
   * Called when the admin confirms. Receives the optional reason. Wire this to
   * the client `impersonateUser({ userId, reason })` from `@ccatto/react-auth`.
   */
  onConfirm: (reason?: string) => void;
  /** Require a non-empty reason before confirming. Default: false. */
  requireReason?: boolean;
  /** Disable the trigger. */
  disabled?: boolean;
  /** Trigger button label. Default: "View as user". */
  label?: string;
  /** Confirm button label. Default: "View as user". */
  confirmLabel?: string;
  /** Placeholder for the reason field. */
  reasonPlaceholder?: string;
  className?: string;
}

/**
 * ViewAsUserButtonCatto - a button + confirm step for starting impersonation
 * from an admin user list. Presentational only (props + callbacks; no auth
 * import). The confirm step includes an optional (or required) reason that is
 * passed back via `onConfirm`.
 */
export default function ViewAsUserButtonCatto({
  userName,
  onConfirm,
  requireReason = false,
  disabled = false,
  label = "View as user",
  confirmLabel = "View as user",
  reasonPlaceholder = "Reason (for the audit log)",
  className,
}: ViewAsUserButtonCattoProps) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const reasonId = useId();

  const trimmed = reason.trim();
  const canConfirm = !requireReason || trimmed.length > 0;

  const close = () => {
    setOpen(false);
    setReason("");
  };

  const confirm = () => {
    if (!canConfirm) return;
    onConfirm(trimmed ? trimmed : undefined);
    close();
  };

  return (
    <>
      <ButtonCatto
        onClick={() => setOpen(true)}
        disabled={disabled}
        variant="outline"
        size="small"
        width="fit"
        leftIcon={<Eye className="h-4 w-4" aria-hidden="true" />}
        className={className}
        aria-label={`${label}: ${userName}`}
      >
        {label}
      </ButtonCatto>

      <MellowModalCatto
        isOpen={open}
        onClose={close}
        theme="warning"
        size="md"
        title={`View as ${userName}?`}
        footer={
          <div className="flex justify-end gap-2">
            <ButtonCatto onClick={close} variant="secondary" size="small" width="fit">
              Cancel
            </ButtonCatto>
            <ButtonCatto
              onClick={confirm}
              variant="primary"
              size="small"
              width="fit"
              disabled={!canConfirm}
            >
              {confirmLabel}
            </ButtonCatto>
          </div>
        }
      >
        <div className="space-y-3">
          <p className="text-sm">
            You will act as <span className="font-semibold">{userName}</span>{" "}
            until you exit. Account-safety actions (email, password, sign-in
            methods, deletion) stay blocked while impersonating, and this is
            recorded in the audit log.
          </p>
          <div className="space-y-1">
            <label
              htmlFor={reasonId}
              className="block text-xs font-medium text-theme-text-muted"
            >
              {requireReason ? "Reason (required)" : "Reason (optional)"}
            </label>
            <textarea
              id={reasonId}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={reasonPlaceholder}
              rows={2}
              className={cn(
                "w-full rounded-md border border-theme-border bg-theme-surface px-3 py-2 text-sm",
                "text-theme-text placeholder:text-theme-text-muted",
                "focus:outline-none focus:ring-2 focus:ring-theme-primary",
              )}
            />
          </div>
        </div>
      </MellowModalCatto>
    </>
  );
}
