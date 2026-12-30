import React, { useState } from "react";
import { Language, t } from "../utils/i18n";
import { JsonDropzone } from "./JsonDropzone";

interface CloseFriendsFallbackProps {
  lang: Language;
  onLoadFile: (text: string, fileName: string) => void;
  onPaste: (text: string) => void;
}

// Shown only when Instagram did not say who the close friends are: type them, or use the data export.
export const CloseFriendsFallback = ({ lang, onLoadFile, onPaste }: CloseFriendsFallbackProps) => {
  const [text, setText] = useState("");
  return (
    <div className="cf-fallback" role="group" aria-label={t(lang, "cfImportTitle")}>
      <p>{t(lang, "cfManualHint")}</p>
      <textarea
        rows={3}
        placeholder={t(lang, "pasteWhitelistPlaceholder")}
        value={text}
        onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setText(e.currentTarget.value)}
      />
      <button type="button" className="load-cached-scan" disabled={text.trim() === ""} onClick={() => onPaste(text)}>
        {t(lang, "cfAddPasted")}
      </button>
      <JsonDropzone
        lang={lang}
        title={t(lang, "cfImportTitle")}
        expectedFile="close_friends.json"
        onText={onLoadFile}
      />
    </div>
  );
};
