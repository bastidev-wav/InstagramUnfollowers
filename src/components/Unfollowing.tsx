import React from "react";
import { getUnfollowLogForDisplay } from "../utils/utils";
import { State } from "../model/state";
import { Language, t } from "../utils/i18n";

const ABORT_MESSAGES = {
  blocked: "actionBlockedWarning",
  sessionMissing: "sessionTokenMissing",
  accountChanged: "queueAccountChanged",
  noCloseFriends: "cfAborted",
  stopped: "queueStopped",
} as const;

interface UnfollowingProps {
  state: State;
  handleUnfollowFilter: (e: React.ChangeEvent<HTMLInputElement>) => void;
  paused: boolean;
  onTogglePause: () => void;
  onStop: () => void;
  lang: Language;
}

export const Unfollowing = (
  {
    state,
    handleUnfollowFilter,
    paused,
    onTogglePause,
    onStop,
    lang,
  }: UnfollowingProps) => {

  if (state.status !== "unfollowing") {
    return null;
  }

  const isQueueRunning = !state.aborted && state.unfollowLog.length < state.selectedResults.length;

  return (
    <section className="workspace-layout">
      <aside className="app-sidebar">
        <div className="panel-heading">
          <span>{t(lang, state.removeFollowers ? "fansQueue" : "unfollowQueue")}</span>
          <strong>{state.percentage}%</strong>
        </div>
        <menu className="flex column grow m-clear p-clear">
          <p>{t(lang, "filters")}</p>
          <label className="badge m-small">
            <input
              type="checkbox"
              name="showSucceeded"
              checked={state.filter.showSucceeded}
              onChange={handleUnfollowFilter}
            />
            &nbsp;{t(lang, "succeeded")}
          </label>
          <label className="badge m-small">
            <input
              type="checkbox"
              name="showFailed"
              checked={state.filter.showFailed}
              onChange={handleUnfollowFilter}
            />
            &nbsp;{t(lang, "failed")}
          </label>
        </menu>
        {isQueueRunning && (
          <div className="sidebar-footer-controls">
            <button type="button" className="button-control button-pause" onClick={onTogglePause}>
              {t(lang, paused ? "resume" : "pause")}
            </button>
            <button type="button" className="button-control button-pause" onClick={onStop}>
              {t(lang, "crStop")}
            </button>
          </div>
        )}
      </aside>
      <article className="unfollow-log-container">
        {state.aborted && (
          <div className="fs-large p-medium clr-red" role="alert">
            {t(lang, state.removeFollowers && state.aborted === "stopped" ? "fansStopped" : ABORT_MESSAGES[state.aborted])}
          </div>
        )}
        {state.unfollowLog.length === state.selectedResults.length && (
          <>
            <hr />
            <div className="fs-large p-medium clr-green">{t(lang, "allDone")}</div>
            <hr />
          </>
        )}
        {getUnfollowLogForDisplay(state.unfollowLog, state.searchTerm, state.filter).map(
          (entry, index) =>
            entry.skipped ? (
              <div className="p-medium" key={entry.user.id}>
                {t(lang, "skippedWhitelisted")} {entry.user.username} [{index + 1}/
                {state.selectedResults.length}]
              </div>
            ) : entry.unfollowedSuccessfully ? (
              <div className="p-medium" key={entry.user.id}>
                {t(lang, state.removeFollowers ? "fansRemoved" : "unfollowed")}
                <a
                  className="clr-inherit"
                  target="_blank"
                  href={`/${entry.user.username}`}
                  rel="noreferrer"
                >
                  &nbsp;{entry.user.username}
                </a>
                <span className="clr-cyan">
                  &nbsp; [{index + 1}/{state.selectedResults.length}]
                </span>
              </div>
            ) : (
              <div className="p-medium clr-red" key={entry.user.id}>
                {t(lang, state.removeFollowers ? "fansFailed" : "failedToUnfollow")} {entry.user.username} [{index + 1}/
                {state.selectedResults.length}]
              </div>
            ),
        )}
      </article>
    </section>
  );
};
