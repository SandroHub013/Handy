/**
 * Decides what a History Limit draft should be committed as.
 *
 * Committing is destructive and irreversible: `update_history_limit` prunes the
 * history down to the new limit the moment it lands, and a deleted recording is
 * gone. So the draft the user is still typing must never reach it — on the way
 * from `5` to `10000` the field passes through `1`, which would prune the
 * history to a single entry before the second digit is typed (#1262).
 *
 * Returns the value to send, or `null` when nothing should be sent:
 * an unusable draft (empty, non-numeric, negative), or one that matches what is
 * already stored — re-sending that would run the prune for no reason.
 */
export function resolveHistoryLimitCommit(
  draft: string,
  current: number,
): number | null {
  const value = Number.parseInt(draft, 10);
  if (!Number.isFinite(value) || value < 0) {
    return null;
  }
  if (value === current) {
    return null;
  }
  return value;
}
