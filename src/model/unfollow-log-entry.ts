import { UserNode } from "./user";

export interface UnfollowLogEntry {
  readonly user: UserNode;
  readonly unfollowedSuccessfully: boolean;
  // Whitelisted after being queued: nothing was sent to Instagram.
  readonly skipped?: boolean;
}
