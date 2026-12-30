import React, { useRef, useState } from 'react';
import { Language, t } from '../utils/i18n';

interface JsonDropzoneProps {
  lang: Language;
  title: string;
  // Name of the export file this area expects, shown to the user.
  expectedFile: string;
  onText: (text: string, fileName: string) => void;
}

// Area to drop or pick one JSON file from the Instagram data export.
export const JsonDropzone = ({ lang, title, expectedFile, onText }: JsonDropzoneProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const processFile = (file: File | undefined) => {
    if (!file) {
      return;
    }
    if (!file.name.toLowerCase().endsWith('.json') && file.type !== 'application/json') {
      alert(t(lang, 'selectJsonFile', expectedFile));
      return;
    }
    const reader = new FileReader();
    reader.onload = ev => onText(ev.target?.result as string, file.name);
    reader.onerror = () => alert(t(lang, 'failedToReadFile'));
    reader.readAsText(file);
  };

  return (
    <>
      <input
        ref={fileInputRef}
        type='file'
        accept='application/json,.json'
        className='hidden-file-input'
        onChange={e => {
          const file = e.currentTarget.files?.[0];
          e.currentTarget.value = ''; // reset so re-picking the same file re-triggers onChange
          processFile(file);
        }}
      />
      <div
        className={`cr-dropzone ${dragging ? 'cr-dropzone-active' : ''}`}
        onClick={() => fileInputRef.current?.click()}
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragEnter={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={e => { e.preventDefault(); setDragging(false); }}
        onDrop={e => {
          e.preventDefault();
          setDragging(false);
          processFile(e.dataTransfer?.files?.[0]);
        }}
        role='button'
        tabIndex={0}
      >
        <strong>{title}</strong>
        <span>{t(lang, 'dragDropPendingJson')} <code>{expectedFile}</code></span>
      </div>
    </>
  );
};
