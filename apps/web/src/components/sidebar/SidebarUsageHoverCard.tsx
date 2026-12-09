import type { ReactElement } from "react";
import { useState } from "react";
import { useAtomValue } from "@effect/atom-react";
import { refreshUsageLimits } from "@t3tools/client-runtime/state/usage";
import {
  collectLimitAccounts,
  collectLimitPools,
  displayLimitWindows,
  type LimitPool,
  type LimitPoolWindow,
} from "@t3tools/shared/usageLimits";
import { formatDuration, formatResetsIn } from "@t3tools/shared/usageLimitsCopy";
import { T, useGT, useMessages } from "gt-react";

import { cn } from "~/lib/utils";
import { environmentPresentations } from "../../state/presentation";
import { serverEnvironment } from "../../state/server";
import { useAtomCommand } from "../../state/use-atom-command";
import { ProviderInstanceIcon } from "../chat/ProviderInstanceIcon";
import { providerClients } from "../settings/providerDriverMeta";
import { PreviewCard, PreviewCardPopup, PreviewCardTrigger } from "../ui/preview-card";
import { barColor, usePaceMark } from "../usage/UsageLimits";
import { readUsagePagePreferences } from "../usage/usagePagePreferences";
import { PROVIDER_PRESENTATION } from "../usage/usageProviders";

/** Jason's fork: hovering the sidebar's Usage button shows how much of each limit is left. */
export function SidebarUsageHoverCard({ trigger }: { readonly trigger: ReactElement }) {
  const [open, setOpen] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const presentations = useAtomValue(environmentPresentations.presentationsWithProvidersAtom);
  const refreshProviders = useAtomCommand(serverEnvironment.refreshProviders, {
    reportFailure: false,
  });

  const onOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) return;
    setNow(Date.now());
    // Automatic refreshes are throttled per environment, so hovering often stays cheap.
    const refreshes = Array.from(presentations, ([environmentId, presentation]) =>
      presentation.connection.phase === "connected" && presentation.serverConfig !== null
        ? refreshUsageLimits(
            environmentId,
            () => refreshProviders({ environmentId, input: { limitsOnly: true, fresh: false } }),
            true,
          )
        : undefined,
    );
    void Promise.allSettled(refreshes).then(() => setNow(Date.now()));
  };

  return (
    <PreviewCard open={open} onOpenChange={onOpenChange}>
      <PreviewCardTrigger render={trigger} delay={250} closeDelay={120} />
      {open ? (
        <PreviewCardPopup side="top" align="start" className="w-72 max-w-[calc(100vw-2rem)]">
          <UsageSummary presentations={presentations} now={now} />
        </PreviewCardPopup>
      ) : null}
    </PreviewCard>
  );
}

function UsageSummary({
  presentations,
  now,
}: {
  readonly presentations: Parameters<typeof collectLimitAccounts>[0];
  readonly now: number;
}) {
  const hiddenDrivers = new Set(
    (readUsagePagePreferences().hiddenProviders ?? []).map(
      (provider) => PROVIDER_PRESENTATION[provider].driverKind,
    ),
  );
  const pools = collectLimitPools(collectLimitAccounts(presentations), now).filter(
    (pool) => !hiddenDrivers.has(pool.driver) && displayLimitWindows(pool).length > 0,
  );
  if (pools.length === 0) {
    return (
      <p className="p-3 text-xs text-muted-foreground">
        <T>No provider reports usage limits.</T>
      </p>
    );
  }
  return (
    <div className="flex flex-col gap-3 p-3">
      {pools.map((pool) => (
        <PoolSummary key={pool.driver} pool={pool} now={now} />
      ))}
    </div>
  );
}

function PoolSummary({ pool, now }: { readonly pool: LimitPool; readonly now: number }) {
  const label = providerClients.get(pool.driver)?.label ?? String(pool.driver);
  return (
    <section className="flex flex-col gap-2">
      <h3 className="flex items-center gap-1.5 text-xs font-medium text-foreground">
        <ProviderInstanceIcon
          driverKind={pool.driver}
          displayName={label}
          indicatorBackground="var(--popover)"
          className="size-4"
          iconClassName="size-3.5 text-foreground/80"
        />
        {label}
      </h3>
      {displayLimitWindows(pool).map((window) => (
        <WindowSummary
          key={`${window.kind}:${window.id}`}
          window={window}
          color={barColor(pool.driver)}
          now={now}
        />
      ))}
    </section>
  );
}

function WindowSummary({
  window,
  color,
  now,
}: {
  readonly window: LimitPoolWindow;
  readonly color: string;
  readonly now: number;
}) {
  const gt = useGT();
  const m = useMessages();
  const [barRef, paceMark] = usePaceMark(window.paceRemainingPercent);
  const remaining = window.remainingPercent;
  const [single] = window.members;
  const nextRefill = window.resets.find((reset) => reset.at > now && reset.restoresPercent > 0);
  const resets =
    window.members.length === 1 && single
      ? formatResetsIn(single.window, now, m, "in")
      : nextRefill
        ? gt`+${{ percent: nextRefill.restoresPercent }}% in ${{
            duration: formatDuration(nextRefill.at - now, m),
          }}`
        : null;
  return (
    <div className="flex flex-col gap-1">
      <div className="flex min-w-0 items-baseline gap-2 text-xs">
        <span className="min-w-0 truncate text-muted-foreground">{window.label}</span>
        <span
          className={cn(
            "ms-auto shrink-0 font-medium tabular-nums",
            remaining <= 10 ? "text-destructive" : "text-foreground",
          )}
        >
          {gt`${{ remaining }}% left`}
        </span>
        {resets ? (
          <span className="shrink-0 text-muted-foreground tabular-nums">{resets}</span>
        ) : null}
      </div>
      <div ref={barRef} className="relative h-1.5">
        <div className="absolute inset-0" style={paceMark?.gap}>
          <div className="absolute inset-0 rounded-full bg-muted" />
          {remaining > 0 ? (
            <div
              className="absolute inset-y-0 left-0 rounded-full"
              style={{ width: `${remaining}%`, backgroundColor: color }}
            />
          ) : null}
        </div>
        {paceMark ? (
          <span
            aria-hidden
            className="absolute -inset-y-0.5 w-0.5 -translate-x-1/2 rounded-full bg-foreground"
            style={paceMark.tick}
          />
        ) : null}
      </div>
    </div>
  );
}
