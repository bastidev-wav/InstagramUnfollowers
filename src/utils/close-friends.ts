import { UserNode } from "../model/user";
import { usernameFromLabelValues, usernameFromProfileUrl, USERNAME_PATTERN } from "./cancel-requests";
import { createWhitelistMatcher, placeholderAvatar } from "./utils";

export type CloseFriendsError = "notCloseFriends" | "empty" | "unreadable";

export type CloseFriendsResult =
  | { readonly ok: true; readonly usernames: readonly string[] }
  | { readonly ok: false; readonly error: CloseFriendsError };

const CLOSE_FRIENDS_NAME = /close[_ -]?friends/i;

function usernameFromEntry(entry: any): string {
  const items: any[] = Array.isArray(entry?.string_list_data) ? entry.string_list_data : [];
  // The profile link first: unlike the other fields it can only be a username.
  for (const item of items) {
    const username = usernameFromProfileUrl(item?.href);
    if (username) {
      return username;
    }
  }
  const labelled = usernameFromLabelValues(Array.isArray(entry?.label_values) ? entry.label_values : []);
  if (labelled) {
    return labelled;
  }
  for (const candidate of [...items.map(item => item?.value), entry?.title]) {
    if (typeof candidate === "string" && USERNAME_PATTERN.test(candidate.trim())) {
      return candidate.trim();
    }
  }
  return "";
}

/**
 * Reads close_friends.json from the Instagram data export. Everyone missing from
 * the result can end up unfollowed, so it is all or nothing: another file of the
 * export, or a single entry without a clear username, is refused.
 */
export function parseCloseFriends(jsonText: string, fileName: string): CloseFriendsResult {
  let raw: any;
  try {
    raw = JSON.parse(jsonText);
  } catch {
    return { ok: false, error: "unreadable" };
  }
  let entries: any;
  if (Array.isArray(raw)) {
    // A bare list does not say what it is, only its file name does.
    entries = CLOSE_FRIENDS_NAME.test(fileName) ? raw : undefined;
  } else if (raw !== null && typeof raw === "object") {
    const key = Object.keys(raw).find(k => CLOSE_FRIENDS_NAME.test(k));
    entries = key === undefined ? undefined : raw[key];
  }
  if (!Array.isArray(entries)) {
    return { ok: false, error: "notCloseFriends" };
  }
  if (entries.length === 0) {
    return { ok: false, error: "empty" };
  }
  const usernames = entries.map(entry => usernameFromEntry(entry).toLowerCase());
  if (usernames.some(username => username === "")) {
    console.warn("Close friends: entries without a username:", entries.filter((_, i) => usernames[i] === ""));
    return { ok: false, error: "unreadable" };
  }
  return { ok: true, usernames: Array.from(new Set(usernames)) };
}

export function getCloseFriends(whitelist: readonly UserNode[]): readonly UserNode[] {
  return whitelist.filter(user => user.close_friend === true);
}

const USERNAME_ONLY_PREFIX = "close_friend_";

/** Whitelist entry for a close friend of whom only the username is known. */
export function closeFriendFromUsername(username: string): UserNode {
  return {
    id: `${USERNAME_ONLY_PREFIX}${username}`,
    username,
    full_name: "",
    profile_pic_url: placeholderAvatar(username),
    is_private: false,
    is_verified: false,
    followed_by_viewer: true,
    follows_viewer: false,
    requested_by_viewer: false,
  };
}

/** Usernames typed or pasted by hand; undefined if any of them is not a valid one. */
export function parseTypedUsernames(text: string): readonly string[] | undefined {
  const names = text.split(/[\s,;]+/).map(name => name.replace(/^@+/, "").toLowerCase()).filter(name => name !== "");
  return names.length > 0 && names.every(name => USERNAME_PATTERN.test(name)) ? Array.from(new Set(names)) : undefined;
}

/**
 * Adds close friends to the whitelist, which is what protects them everywhere.
 * Earlier ones are kept: dropping someone from the protected list must be a
 * decision, not a side effect.
 */
export function addCloseFriends(whitelist: readonly UserNode[], friends: readonly UserNode[]): readonly UserNode[] {
  const isKnown = createWhitelistMatcher(whitelist);
  const byId = new Map(friends.map(friend => [friend.id, friend] as const));
  const byUsername = new Map(friends.map(friend => [friend.username.toLowerCase(), friend] as const));
  return [
    ...whitelist.map(user => {
      const friend = byId.get(user.id) ?? byUsername.get(user.username.toLowerCase());
      if (friend === undefined) {
        return user;
      }
      // A real id also survives a change of username, so it replaces a username-only entry.
      return { ...(friend.id.startsWith(USERNAME_ONLY_PREFIX) ? user : friend), close_friend: true };
    }),
    ...friends.filter(friend => !isKnown(friend)).map(friend => ({ ...friend, close_friend: true })),
  ];
}

/** Close friends absent from the scanned following list: renamed, or simply not followed. */
export function findMissingCloseFriends(whitelist: readonly UserNode[], following: readonly UserNode[]): readonly string[] {
  const usernames = new Set(following.map(user => user.username.toLowerCase()));
  const ids = new Set(following.map(user => user.id));
  return getCloseFriends(whitelist)
    .filter(user => !usernames.has(user.username.toLowerCase()) && !ids.has(user.id))
    .map(user => user.username);
}

/** Rough duration of an unfollow queue, waits included. */
export function estimateQueueMs(count: number, timeBetween: number, pauseEveryFive: number): number {
  return Math.max(0, count - 1) * timeBetween * 1.1 + Math.floor(Math.max(0, count - 1) / 5) * pauseEveryFive;
}
