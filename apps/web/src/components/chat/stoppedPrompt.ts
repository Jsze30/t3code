import type { MessageId, OrchestrationV2Run } from "@t3tools/contracts";
import { type TimelineEntry, workLogEntryIsToolLike } from "../../session-logic";

/**
 * Jason's fork: the last prompt, when its run was stopped before the agent produced anything
 * beyond thinking,
 * so pressing Up can rewind it into the composer instead of leaving a copy in the thread.
 * Stopped, empty prompts just before it go too: Claude can only rewind to a turn that replied.
 */
export function findStoppedEmptyPrompt(input: {
  readonly entries: ReadonlyArray<TimelineEntry>;
  readonly runs: ReadonlyArray<Pick<OrchestrationV2Run, "id" | "status">>;
  readonly revertTurnCountByUserMessageId: ReadonlyMap<MessageId, number>;
}): { readonly messageId: MessageId; readonly turnCount: number } | null {
  const stoppedRunIds = new Set(
    input.runs.flatMap((run) =>
      run.status === "interrupted" || run.status === "cancelled" ? [run.id] : [],
    ),
  );
  let latest: MessageId | null = null;
  let turnCount: number | undefined;
  let end = input.entries.length;
  while (end > 0) {
    const promptIndex = input.entries.findLastIndex(
      (entry, index) => index < end && entry.kind === "message" && entry.message.role === "user",
    );
    const prompt = input.entries[promptIndex];
    if (prompt?.kind !== "message" || !prompt.message.runId) break;
    if (!stoppedRunIds.has(prompt.message.runId)) break;
    const producedOutput = input.entries
      .slice(promptIndex + 1, end)
      .some(
        (entry) =>
          entry.kind !== "event" &&
          (entry.kind !== "work" ||
            (workLogEntryIsToolLike(entry.entry) && entry.entry.tone !== "thinking")),
      );
    if (producedOutput) break;
    latest ??= prompt.message.id;
    turnCount = input.revertTurnCountByUserMessageId.get(prompt.message.id) ?? turnCount;
    end = promptIndex;
  }
  return latest === null || turnCount === undefined ? null : { messageId: latest, turnCount };
}
