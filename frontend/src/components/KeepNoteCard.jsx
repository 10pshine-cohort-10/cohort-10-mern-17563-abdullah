import { formatRelativeDate, stripHtml } from '../utils/noteHelpers';

export default function KeepNoteCard({
  note,
  isPinned,
  onOpen,
  onTogglePin,
  onDuplicate,
  onDelete,
  onContextMenu,
}) {
  const hasContent = Boolean(stripHtml(note.content));

  return (
    <article
      className={`keep-card ${isPinned ? 'is-pinned' : ''}`}
      onClick={() => onOpen(note)}
      onContextMenu={(e) => onContextMenu(e, note)}
      tabIndex={0}
      role="button"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen(note);
        }
      }}
      aria-label={`Open note ${note.title || 'Untitled note'}`}
    >
      <button
        type="button"
        className={`keep-card-pin ${isPinned ? 'is-pinned' : ''}`}
        onClick={(e) => {
          e.stopPropagation();
          onTogglePin(note.id);
        }}
        title={isPinned ? 'Unpin note' : 'Pin note'}
        aria-label={isPinned ? 'Unpin note' : 'Pin note'}
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill={isPinned ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 17v5" />
          <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
        </svg>
      </button>

      <h3 className="keep-card-title">
        {note.title?.trim() || 'Untitled note'}
      </h3>

      {hasContent ? (
        <div
          className="keep-card-body"
          dangerouslySetInnerHTML={{ __html: note.content }}
        />
      ) : (
        <p className="keep-card-empty">Empty note</p>
      )}

      <div className="keep-card-footer">
        <span className="keep-card-date">{formatRelativeDate(note.updated_at)}</span>

        <div className="keep-card-actions" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            className="keep-card-action-btn"
            onClick={() => onDuplicate(note)}
            title="Duplicate note"
            aria-label="Duplicate note"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
            </svg>
          </button>

          <button
            type="button"
            className="keep-card-action-btn is-danger"
            onClick={() => onDelete(note.id)}
            title="Delete note"
            aria-label="Delete note"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
              <path d="M10 11v6" />
              <path d="M14 11v6" />
            </svg>
          </button>
        </div>
      </div>
    </article>
  );
}
