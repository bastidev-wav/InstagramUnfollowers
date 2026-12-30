import { UserNode } from "../model/user";
import { Timings } from "../model/timings";
import { WHITELISTED_RESULTS_STORAGE_KEY, TIMINGS_STORAGE_KEY, LAST_SCAN_RESULTS_STORAGE_KEY, LAST_SCAN_TIMESTAMP_STORAGE_KEY, LAST_SCAN_INCOMPLETE_STORAGE_KEY, BLOCKED_UNTIL_STORAGE_KEY } from "../constants/constants";
import { deduplicateUsersById, downloadBlob, getCookie } from "./utils";
import { Language, t } from "./i18n";

/**
 * Export whitelist to a JSON file
 */
export const exportWhitelist = (whitelistedUsers: readonly UserNode[], lang: Language): void => {
  if (whitelistedUsers.length === 0) {
    alert(t(lang, "noUsers"));
    return;
  }

  const dataStr = JSON.stringify(whitelistedUsers, null, 2);
  downloadBlob(
    new Blob([dataStr], { type: "application/json" }),
    `instagram-whitelist-${new Date().toISOString().split('T')[0]}.json`,
  );
};

/**
 * Import whitelist from a JSON file
 */
export const importWhitelist = (
  file: File,
  onSuccess: (users: readonly UserNode[]) => void,
  onError: (message: string) => void,
  lang: Language,
): void => {
  const reader = new FileReader();
  
  reader.onload = (e) => {
    try {
      const content = e.target?.result as string;
      const importedUsers = JSON.parse(content) as UserNode[];
      
      // Validate the imported data
      if (!Array.isArray(importedUsers)) {
        onError(t(lang, "invalidWhitelistFile"));
        return;
      }
      
      // Basic validation of user structure
      const isValid = importedUsers.every(user => 
        user.id && 
        user.username && 
        typeof user.id === "string" && 
        typeof user.username === "string"
      );
      
      if (!isValid) {
        onError(t(lang, "invalidWhitelistUsers"));
        return;
      }
      
      onSuccess(importedUsers);
    } catch (error) {
      onError(t(lang, "failedToParseWhitelist", error instanceof Error ? error.message : t(lang, "unknownError")));
    }
  };
  
  reader.onerror = () => {
    onError(t(lang, "failedToReadFile"));
  };
  
  reader.readAsText(file);
};

/**
 * Storage key suffix of an account: the given one, or the logged-in one.
 */
export const accountKeySuffix = (accountId?: string | null): string => `-${accountId ?? getCookie("ds_user_id") ?? ""}`;

/**
 * Reads a whitelist of one account. Accounts without a list of their own yet
 * start from the list older versions shared between all accounts, so nobody
 * loses protection; saving creates the account's own list.
 */
export const readAccountList = (key: string, accountId?: string | null): string | null =>
  localStorage.getItem(key + accountKeySuffix(accountId)) ?? localStorage.getItem(key);

/**
 * Load whitelist from localStorage
 */
export const loadWhitelist = (accountId?: string | null): readonly UserNode[] => {
  try {
    const whitelistedResultsFromStorage = readAccountList(WHITELISTED_RESULTS_STORAGE_KEY, accountId);
    if (!whitelistedResultsFromStorage) {
      return [];
    }
    const parsed = JSON.parse(whitelistedResultsFromStorage);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

/**
 * Save whitelist to localStorage
 */
export const saveWhitelist = (whitelistedUsers: readonly UserNode[], accountId?: string | null): void => {
  try {
    localStorage.setItem(WHITELISTED_RESULTS_STORAGE_KEY + accountKeySuffix(accountId), JSON.stringify(whitelistedUsers));
  } catch (e) {
    console.warn("Could not save whitelist to storage:", e);
  }
};

/**
 * Merge imported whitelist with existing whitelist (avoiding duplicates)
 */
export const mergeWhitelists = (
  existing: readonly UserNode[],
  imported: readonly UserNode[]
): readonly UserNode[] => {
  const existingIds = new Set(existing.map(user => user.id));
  const uniqueImported = imported.filter(user => !existingIds.has(user.id));
  return [...existing, ...uniqueImported];
};

const isTimings = (value: unknown): value is Timings => {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }

  return Object.values(value).every((timing) => typeof timing === "number");
};

/**
 * Load timings from localStorage
 */
export const loadTimings = (): Timings | null => {
  const timingsFromStorage = localStorage.getItem(TIMINGS_STORAGE_KEY);

  if (timingsFromStorage === null) {
    return null;
  }

  try {
    const parsedTimings: unknown = JSON.parse(timingsFromStorage);
    return isTimings(parsedTimings) ? parsedTimings : null;
  } catch {
    return null;
  }
};

/**
 * Save timings to localStorage
 */
export const saveTimings = (timings: Timings): void => {
  try {
    localStorage.setItem(TIMINGS_STORAGE_KEY, JSON.stringify(timings));
  } catch (e) {
    console.warn("Could not save timings to storage:", e);
  }
};

/**
 * Cache completed scan results locally for instant recall, per account.
 * `accountId` is the viewer captured when the scan started. Passing it keeps a
 * scan that outlives an account switch under the account it came from, instead
 * of overwriting the new account's cache.
 */
export const saveCachedScanResults = (results: readonly UserNode[], incomplete: boolean, accountId?: string | null): void => {
  try {
    const suffix = accountKeySuffix(accountId);
    localStorage.setItem(LAST_SCAN_RESULTS_STORAGE_KEY + suffix, JSON.stringify(results));
    localStorage.setItem(LAST_SCAN_TIMESTAMP_STORAGE_KEY + suffix, String(Date.now()));
    localStorage.setItem(LAST_SCAN_INCOMPLETE_STORAGE_KEY + suffix, String(incomplete));
  } catch (e) {
    console.warn("Could not cache scan results:", e);
  }
};

export interface CachedScan {
  readonly results: readonly UserNode[];
  readonly timestamp: number;
  // The scan was interrupted, so unfollowing stays locked when it is loaded again.
  readonly incomplete: boolean;
}

/**
 * Drop an account that was just unfollowed, keeping the date of the scan.
 */
export const removeFromCachedScan = (userId: string, accountId: string): void => {
  try {
    const key = LAST_SCAN_RESULTS_STORAGE_KEY + accountKeySuffix(accountId);
    const parsed = JSON.parse(localStorage.getItem(key) ?? "null");
    if (Array.isArray(parsed)) {
      localStorage.setItem(key, JSON.stringify((parsed as UserNode[]).filter(user => user.id !== userId)));
    }
  } catch (e) {
    console.warn("Could not update the cached scan:", e);
  }
};

/**
 * Load cached scan results from localStorage
 */
export const loadCachedScanResults = (): CachedScan | null => {
  try {
    const suffix = accountKeySuffix();
    const raw = localStorage.getItem(LAST_SCAN_RESULTS_STORAGE_KEY + suffix);
    const time = localStorage.getItem(LAST_SCAN_TIMESTAMP_STORAGE_KEY + suffix);
    if (!raw || !time) {
      return null;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return null;
    }
    return {
      results: deduplicateUsersById(parsed as readonly UserNode[]),
      timestamp: Number(time),
      incomplete: localStorage.getItem(LAST_SCAN_INCOMPLETE_STORAGE_KEY + suffix) === "true",
    };
  } catch {
    return null;
  }
};

/**
 * Timestamp (ms) until which scans and unfollows must not start.
 */
export const getBlockedUntil = (): number => {
  try {
    return Number(localStorage.getItem(BLOCKED_UNTIL_STORAGE_KEY) ?? 0);
  } catch {
    return 0;
  }
};

export const setBlockedUntil = (until: number): void => {
  try {
    localStorage.setItem(BLOCKED_UNTIL_STORAGE_KEY, String(until));
  } catch (e) {
    console.warn("Could not persist the cooldown:", e);
  }
};
