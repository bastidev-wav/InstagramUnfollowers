import { UserNode } from "./user";
import { ScanningTab } from "./scanning-tab";
import { ScanningFilter } from "./scanning-filter";
import { UnfollowLogEntry } from "./unfollow-log-entry";
import { UnfollowFilter } from "./unfollow-filter";
import { CancelRequest } from "./cancel-request";

type ScanningState = {
  readonly status: 'scanning';
  readonly page: number;
  readonly currentTab: ScanningTab;
  readonly searchTerm: string;
  readonly percentage: number;
  readonly results: readonly UserNode[];
  readonly whitelistedResults: readonly UserNode[];
  readonly selectedResults: readonly UserNode[];
  readonly filter: ScanningFilter;
  readonly scanIncomplete?: boolean;
  readonly isScanningActive?: boolean;
  readonly totalScanned?: number;
  // Account the results belong to: the unfollow queue refuses to run as any other one.
  readonly viewerId: string | null;
  // "Everyone except close friends": results hold the whole following list, followers included.
  readonly allExceptCloseFriends?: boolean;
  // "Followers I don't follow": results hold followers, and the queue removes them as followers.
  readonly removeFollowers?: boolean;
};

type UnfollowingState = {
  readonly status: 'unfollowing';
  readonly searchTerm: string;
  readonly percentage: number;
  readonly selectedResults: readonly UserNode[];
  readonly unfollowLog: readonly UnfollowLogEntry[];
  readonly filter: UnfollowFilter;
  readonly viewerId: string | null;
  // "Everyone except close friends": results hold the whole following list, followers included.
  readonly allExceptCloseFriends?: boolean;
  // "Followers I don't follow": results hold followers, and the queue removes them as followers.
  readonly removeFollowers?: boolean;
  // Why the queue stopped early (action block / cooldown, no csrftoken, another
  // account logged in, or the user pressed Stop), so the UI does not keep
  // claiming a run is in progress.
  readonly aborted?: 'blocked' | 'sessionMissing' | 'accountChanged' | 'noCloseFriends' | 'stopped';
};

// Pending Requests feature: holds the parsed pending requests being managed.
type CancellingState = {
  readonly status: 'cancelling';
  readonly requests: readonly CancelRequest[];
};

//TODO THIS TYPE OF MULTIPLE STATE NEEDS TO BE SEPARETED IN DIFFERENT FILES ASAP (Global state,unfollowing state, scanning state etc...)
export type State = { readonly status: 'initial' } | ScanningState | UnfollowingState | CancellingState;
