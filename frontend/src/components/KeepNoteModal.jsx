import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import RichTextEditor from './RichTextEditor';
import { formatRelativeDate, getTextStats, stripHtml } from '../utils/noteHelpers';

const AUTOSAVE_DELAY_MS = 700;

export default function KeepNoteModal({
  note,
  isPinned,
  onTogglePin,
  onSave,
  onDuplicate,
  onDelete,
  onClose,
}) {
  const [title, setTitle] = useState(note.title || '');
  const [content, setContent] = useState(note.content || '');
  const [saveStatus, setSaveStatus] = useState('saved'); // 'saved' | 'unsaved' | 'saving' | 'error'
  const [validationError, setValidationError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const saveTimerRef = useRef(null);
  const draftRef = useRef({ title: note.title || '', content: note.content || '' });
  const titleRef = useRef(null);

  useEffect(() => {
    draftRef.current = { title, content };
  }, [title, content]);

  const persist = useCallback(
    async (nextTitle, nextContent) => {
      const trimmedTitle = nextTitle.trim();
      const hasBody = Boolean(stripHtml(nextContent));

      if (!trimmedTitle) {
        setValidationError('Title is required.');
        setSaveStatus('error');
        return false;
      }
      if (!hasBody) {
        setValidationError('Note content is required.');
        setSaveStatus('error');
        return false;
      }

      setValidationError('');
      setSaveStatus('saving');
      try {
        await onSave(note.id, {
          title: trimmedTitle,
          content: nextContent,
        });
        setSaveStatus('saved');
        return true;
      } catch {
        setSaveStatus('error');
        return false;
      }
    },
    [note.id, onSave]
  );

  const scheduleSave = useCallback(
    (nextTitle, nextContent) => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      setSaveStatus('unsaved');
      saveTimerRef.current = setTimeout(() => {
        persist(nextTitle, nextContent);
      }, AUTOSAVE_DELAY_MS);
    },
    [persist]
  );

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, []);

  const handleCloseAndFlush = useCallback(async () => {
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
      const ok = await persist(draftRef.current.title, draftRef.current.content);
      if (!ok) return;
    } else if (validationError) {
      return;
    }
    onClose();
  }, [onClose, persist, validationError]);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        handleCloseAndFlush();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleCloseAndFlush]);

  function handleTitleChange(e) {
    const nextTitle = e.target.value;
    setTitle(nextTitle);
    if (validationError) setValidationError('');
    scheduleSave(nextTitle, content);
  }

  function handleContentChange(nextContent) {
    setContent(nextContent);
    if (validationError) setValidationError('');
    scheduleSave(title, nextContent);
  }

  function handleManualSave() {
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    persist(title, content);
  }

  async function handleConfirmDelete() {
    if (deleting) return;
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    setDeleting(true);
    try {
      await onDelete(note.id);
      onClose();
    } finally {
      setDeleting(false);
    }
  }

  const stats = useMemo(() => getTextStats(content), [content]);

  return (
    <div
      className="keep-modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          handleCloseAndFlush();
        }
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Edit note"
    >
      <div className="keep-modal">
        <div className="keep-modal-header">
          <input
            ref={titleRef}
            type="text"
            className="keep-modal-title"
            value={title}
            onChange={handleTitleChange}
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
                e.preventDefault();
                handleManualSave();
              }
            }}
            placeholder="Title"
            aria-label="Note title"
          />

          <button
            type="button"
            className={`keep-pin-btn ${isPinned ? 'is-pinned' : ''}`}
            onClick={() => onTogglePin(note.id)}
            title={isPinned ? 'Unpin note' : 'Pin note'}
            aria-label={isPinned ? 'Unpin note' : 'Pin note'}
            aria-pressed={isPinned}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill={isPinned ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 17v5" />
              <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
            </svg>
          </button>
        </div>

        <div className="keep-modal-body">
          <RichTextEditor
            noteId={note.id}
            value={content}
            onChange={handleContentChange}
            onSaveShortcut={handleManualSave}
          />
          {validationError && (
            <div className="keep-validation-error" role="alert">
              {validationError}
            </div>
          )}
        </div>

        <div className="keep-modal-footer">
          <div className="keep-modal-meta">
            <span className={`status-dot status-${saveStatus}`} aria-hidden="true" />
            <span>
              {saveStatus === 'saving' && 'Saving...'}
              {saveStatus === 'saved' && `Edited ${formatRelativeDate(note.updated_at)}`}
              {saveStatus === 'unsaved' && 'Unsaved changes'}
              {saveStatus === 'error' && 'Save failed'}
            </span>
            <span className="keep-meta-sep">·</span>
            <span>{stats.words} {stats.words === 1 ? 'word' : 'words'}</span>
          </div>

          <div className="keep-modal-actions">
            <button
              type="button"
              className="keep-card-action-btn"
              onClick={() => {
                onDuplicate(note);
                onClose();
              }}
              title="Duplicate note"
              aria-label="Duplicate note"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </svg>
            </button>

            {confirmDelete ? (
              <div className="delete-confirm-group">
                <button
                  type="button"
                  className="topbar-delete-confirm"
                  onClick={handleConfirmDelete}
                  disabled={deleting}
                >
                  {deleting ? 'Deleting...' : 'Delete'}
                </button>
                <button
                  type="button"
                  className="topbar-delete-cancel"
                  onClick={() => setConfirmDelete(false)}
                  disabled={deleting}
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="keep-card-action-btn is-danger"
                onClick={() => setConfirmDelete(true)}
                title="Delete note"
                aria-label="Delete note"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                  <path d="M10 11v6" />
                  <path d="M14 11v6" />
                </svg>
              </button>
            )}

            <button
              type="button"
              className="keep-modal-close-btn"
              onClick={handleCloseAndFlush}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
