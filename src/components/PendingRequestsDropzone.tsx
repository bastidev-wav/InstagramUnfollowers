import React from 'react';
import { Language, t } from '../utils/i18n';
import { CancelRequest } from '../model/cancel-request';
import { parsePendingRequests } from '../utils/cancel-requests';
import { JsonDropzone } from './JsonDropzone';

interface PendingRequestsDropzoneProps {
  lang: Language;
  // A parsed pending_follow_requests.json hands the requests up to the app.
  onLoadRequests?: (requests: readonly CancelRequest[]) => void;
}

// Pending Requests feature: drop or pick the pending_follow_requests.json from the Instagram export.
export const PendingRequestsDropzone = ({ lang, onLoadRequests }: PendingRequestsDropzoneProps) => (
  <JsonDropzone
    lang={lang}
    title={t(lang, 'managePendingRequests')}
    expectedFile='pending_follow_requests.json'
    onText={text => {
      try {
        const requests = parsePendingRequests(text);
        if (requests.length === 0) {
          alert(t(lang, 'noPendingRequestsFound'));
          return;
        }
        onLoadRequests?.(requests);
      } catch (err) {
        alert(t(lang, 'couldNotReadFile', err instanceof Error ? err.message : t(lang, 'unknownError')));
      }
    }}
  />
);
