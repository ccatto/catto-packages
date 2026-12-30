// @ccatto/ui - Impersonation Stories
import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import ImpersonationBannerCatto from "./ImpersonationBannerCatto";
import ViewAsUserButtonCatto from "./ViewAsUserButtonCatto";

const meta = {
  title: "Components/Impersonation",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Banner: Story = {
  render: () => (
    <div className="relative min-h-[200px]">
      <ImpersonationBannerCatto
        userName="Jane Doe"
        onExit={() => alert("exit impersonation")}
      />
      <div className="p-6 pt-16 text-theme-text">
        Page content sits below the banner.
      </div>
    </div>
  ),
};

export const BannerBottom: Story = {
  render: () => (
    <div className="relative min-h-[200px]">
      <ImpersonationBannerCatto
        userName="jane@example.com"
        position="bottom"
        offset={64}
        onExit={() => alert("exit")}
      />
      <div className="p-6 text-theme-text">Bottom banner (clears a nav bar).</div>
    </div>
  ),
};

export const ViewAsUserButton: Story = {
  render: () => {
    const [last, setLast] = useState<string>("");
    return (
      <div className="space-y-3 p-6 text-theme-text">
        <ViewAsUserButtonCatto
          userName="Bob Smith"
          requireReason
          onConfirm={(reason) =>
            setLast(`Impersonate Bob Smith (reason: ${reason ?? "none"})`)
          }
        />
        {last && <p className="text-sm text-theme-text-muted">{last}</p>}
      </div>
    );
  },
};
