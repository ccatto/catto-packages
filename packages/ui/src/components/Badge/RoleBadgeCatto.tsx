// @ccatto/ui - RoleBadgeCatto Component
// Read-only, consistently-colored pill for a person's role. Semantic wrapper
// over BadgeCatto (does not re-implement badge styling).
"use client";

import BadgeCatto, { type BadgeSize, type BadgeVariant } from "./BadgeCatto";

export type OrgRole =
  | "platform_admin"
  | "admin"
  | "commissioner"
  | "coach"
  | "captain"
  | "user";

export interface RoleBadgeCattoProps {
  /** Role key. Unknown strings render as a neutral, title-cased badge. */
  role: OrgRole | (string & {});
  /** Override the displayed label (e.g. a translated string from the app). */
  label?: string;
  /** Size — passthrough to BadgeCatto. Default 'sm'. */
  size?: BadgeSize;
  /** Pill shape. Default true (roles read better as pills). */
  rounded?: boolean;
  /** Additional CSS classes. */
  className?: string;
  /** Test id. Defaults to `role-badge-<role>`. */
  "data-testid"?: string;
}

/** role → default label + BadgeCatto variant. */
const ROLE_CONFIG: Record<string, { label: string; variant: BadgeVariant }> = {
  platform_admin: { label: "Super Admin", variant: "primary" },
  admin: { label: "Admin", variant: "info" },
  commissioner: { label: "Commissioner", variant: "warning" },
  coach: { label: "Coach", variant: "success" },
  captain: { label: "Captain", variant: "secondary" },
  user: { label: "Member", variant: "default" },
};

/** "platform_admin" -> "Platform Admin" (fallback label for unknown roles). */
const titleCase = (s: string): string =>
  s.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

/**
 * RoleBadgeCatto - renders a person's role as a consistently-colored pill.
 *
 * Maps a role string to a BadgeCatto variant + a default English label. Unknown
 * roles fall back to a neutral, title-cased badge so a new role never breaks the
 * UI. Labels are user-facing, so apps should pass a translated `label` (the
 * built-in labels are English fallbacks).
 *
 * @example
 * <RoleBadgeCatto role="commissioner" />
 * <RoleBadgeCatto role={member.role} label={t(`roles.${member.role}`)} />
 */
export default function RoleBadgeCatto({
  role,
  label,
  size = "sm",
  rounded = true,
  className,
  "data-testid": testId,
}: RoleBadgeCattoProps) {
  const cfg = ROLE_CONFIG[role] ?? {
    label: titleCase(String(role)),
    variant: "default" as BadgeVariant,
  };

  return (
    <BadgeCatto
      variant={cfg.variant}
      size={size}
      rounded={rounded}
      className={className}
      data-testid={testId ?? `role-badge-${role}`}
    >
      {label ?? cfg.label}
    </BadgeCatto>
  );
}
