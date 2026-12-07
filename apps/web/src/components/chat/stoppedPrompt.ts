import type { ThreadRunSummary } from "@t3tools/client-runtime/state/shell";
import type { MessageId } from "@t3tools/contracts";
import { type TimelineEntry, workLogEntryIsToolLike } from "../../session-logic";

/**
 * Jason's fork: the last prompt, when its run was stopped before the agent produced anything,
 * so pressing Up can rewind it into the composer instead of leaving a copy in the thread.
 */
export function findStoppedEmptyPrompt(input: {
  readonly entries: ReadonlyArray<TimelineEntry>;
  readonly latestRun: ThreadRunSummary | null;
  readonly revertTurnCountByUserMessageId: ReadonlyMap<MessageId, number>;
}): { readonly messageId: MessageId; readonly turnCount: number } | null {
  const run = input.latestRun;
  if (run === null || (run.status !== "interrupted" && run.status !== "cancelled")) return null;
  const promptIndex = input.entries.findLastIndex(
    (entry) => entry.kind === "message" && entry.message.role === "user",
  );
  const prompt = input.entries[promptIndex];
  if (prompt?.kind !== "message" || prompt.message.runId !== run.runId) return null;
  const producedOutput = input.entries
    .slice(promptIndex + 1)
    .some(
      (entry) =>
        entry.kind !== "event" && (entry.kind !== "work" || workLogEntryIsToolLike(entry.entry)),
    );
  if (producedOutput) return null;
  const turnCount = input.revertTurnCountByUserMessageId.get(prompt.message.id);
  return turnCount === undefined ? null : { messageId: prompt.message.id, turnCount };
}
