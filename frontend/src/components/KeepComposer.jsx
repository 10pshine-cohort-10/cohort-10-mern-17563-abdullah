import { useCallback, useEffect, useRef, useState } from 'react';
import RichTextEditor from './RichTextEditor';
import { stripHtml } from '../utils/noteHelpers';

export default function KeepComposer({ onCreateNote, creating }) {
  const [expanded, setExpanded] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [pinned, setPinned] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [composerKey, setComposerKey] = useState(0);

  const containerRef = useRef(null);
  const titleRef = useRef(null);

  const trimmedTitle = title.trim();
  const hasBody = Boolean(stripHtml(content));
  const isCompletelyEmpty = !trimmedTitle && !hasBody;

  const resetAndClose = useCallback(() => {
    setTitle('');
    setContent('');
    setPinned(false);
    setValidationError('');
    setExpanded(false);
    setComposerKey((k) => k + 1);
  }, []);

  const handleSave = useCallback(async () => {
    if (creating) return;

    if (isCompletelyEmpty) {
      resetAndClose();
      return;
    }

    if (!trimmedTitle) {
      setValidationError('Title is required.');
      titleRef.current?.focus();
      return;
    }

    if (!hasBody) {
      setValidationError('Note content is required.');
      return;
    }

    setValidationError('');
    await onCreateNote({
      title: trimmedTitle,
      content,
      pinned,
    });
    resetAndClose();
  }, [creating, isCompletelyEmpty, trimmedTitle, hasBody, content, pinned, onCreateNote, resetAndClose]);

  useEffect(() => {
    if (!expanded) return;

    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        handleSave();
      }
    }

    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        handleSave();
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [expanded, handleSave]);

  function openComposer() {
    setExpanded(true);
    setValidationError('');
    requestAnimationFrame(() => {
      titleRef.current?.focus();
    });
  }

  if (!expanded) {
    return (
      <div className="keep-composer-wrap">
        <button
          type="button"
          className="keep-composer-collapsed"
          onClick={openComposer}
        >
          <span className="keep-composer-placeholder">Take a note...</span>
          <span className="keep-composer-hint" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
            </svg>
          </span>
        </button>
      </div>
    );
  }

  return (
    <div className="keep-composer-wrap">
      <div className="keep-composer-expanded" ref={containerRef}>
        <div className="keep-composer-top">
          <input
            ref={titleRef}
            type="text"
            className="keep-composer-title"
            placeholder="Title"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (validationError) setValidationError('');
            }}
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
                e.preventDefault();
                handleSave();
              }
            }}
            aria-label="New note title"
          />

          <button
            type="button"
            className={`keep-pin-btn ${pinned ? 'is-pinned' : ''}`}
            onClick={() => setPinned((p) => !p)}
            title={pinned ? 'Unpin note' : 'Pin note'}
            aria-label={pinned ? 'Unpin note' : 'Pin note'}
            aria-pressed={pinned}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill={pinned ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 17v5" />
              <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
            </svg>
          </button>
        </div>

        <div className="keep-composer-rte">
          <RichTextEditor
            noteId={`composer-${composerKey}`}
            value={content}
            onChange={(next) => {
              setContent(next);
              if (validationError) setValidationError('');
            }}
            onSaveShortcut={handleSave}
          />
        </div>

        {validationError && (
          <div className="keep-validation-error" role="alert">
            {validationError}
          </div>
        )}

        <div className="keep-composer-footer">
          {!isCompletelyEmpty && (
            <button
              type="button"
              className="keep-composer-discard"
              onClick={resetAndClose}
              disabled={creating}
            >
              Discard
            </button>
          )}
          <button
            type="button"
            className="keep-composer-close"
            onClick={handleSave}
            disabled={creating}
          >
            {creating ? 'Saving...' : isCompletelyEmpty ? 'Close' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
}
