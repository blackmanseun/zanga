/**
 * Whether a resource's onward-sharing guidance permits a coach to share it
 * externally (with clients, participants, or prospective partners).
 *
 * Coach-only, confidential, "reference only", and "check with Zanga first"
 * materials are NOT shareable. This predicate is the security boundary for the
 * public /share/:id link and its file route: a partner-only resource is served
 * publicly through /share only when this returns true.
 *
 * Conservative by default: a resource with no sharing guidance is not shareable.
 */
const NON_SHAREABLE =
  /coach only|confidential|not for circulation|reference only|check with zanga|before sharing/i

export function isShareable(sharing?: string | null): boolean {
  if (!sharing) return false
  return !NON_SHAREABLE.test(sharing)
}
