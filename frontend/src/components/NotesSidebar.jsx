import { useEffect, useRef, useState } from 'react';
import BrandLogo from './BrandLogo';
import { formatRelativeDate, getUserInitials, stripHtml } from '../utils/noteHelpers';

export default function NotesSidebar({
  notes,
  activeNoteId,
  searchQuery,
  onSearchChange,
  onSelectNote,
  onCreateNote,
  onRenameNote,
  onDuplicateNote,
  onDeleteNote,
  creating,
  user,
  onLogout,
  isOpen,
  onClose,
}) {
  const [contextMenu, setContextMenu] = useState(null); // { note, x, y }
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [editingTitle, setEditingTitle] = useState('');

  const menuRef = useRef(null);
  const renameInputRef = useRef(null);

  useEffect(() => {
    if (!contextMenu) return;

    function handlePointerDown(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setContextMenu(null);
      }
    }

    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        setContextMenu(null);
      }
    }

    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [contextMenu]);

  useEffect(() => {
    if (editingNoteId && renameInputRef.current) {
      renameInputRef.current.focus();
      renameInputRef.current.select();
    }
  }, [editingNoteId]);

  function handleContextMenu(e, note) {
    e.preventDefault();
    const menuWidth = 176;
    const menuHeight = 132;
    const x = Math.min(e.clientX, window.innerWidth - menuWidth - 8);
    const y = Math.min(e.clientY, window.innerHeight - menuHeight - 8);
    setContextMenu({ note, x, y });
  }

  function startRename(note) {
    setContextMenu(null);
    setEditingNoteId(note.id);
    setEditingTitle(note.title || '');
  }

  function commitRename(note) {
    const trimmed = editingTitle.trim();
    setEditingNoteId(null);
    if (trimmed && trimmed !== note.title) {
      onRenameNote(note.id, trimmed);
    }
  }

  function cancelRename() {
    setEditingNoteId(null);
    setEditingTitle('');
  }

  return (
    <>
      {isOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside className={`notes-sidebar ${isOpen ? 'is-open' : ''}`} aria-label="Notes navigation">
        <div className="sidebar-header">
          <div className="sidebar-brand">
            <BrandLogo />
            <div className="sidebar-brand-text">
              <span className="sidebar-title">Notes</span>
              <span className="sidebar-count">{notes.length}</span>
            </div>
          </div>

          <button
            type="button"
            className="sidebar-new-btn"
            onClick={onCreateNote}
            disabled={creating}
            title="New note"
            aria-label="Create new note"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            <span>New</span>
          </button>
        </div>

        <div className="sidebar-search">
          <svg
            className="sidebar-search-icon"
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="search"
            className="sidebar-search-input"
            placeholder="Search notes..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search notes"
          />
          {searchQuery && (
            <button
              type="button"
              className="sidebar-search-clear"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          )}
        </div>

        <div
          className="sidebar-list"
          role="list"
          onScroll={() => contextMenu && setContextMenu(null)}
        >
          {notes.length === 0 ? (
            <div className="sidebar-empty">
              <p className="sidebar-empty-title">
                {searchQuery ? 'No matching notes' : 'No notes yet'}
              </p>
              <p className="sidebar-empty-sub">
                {searchQuery
                  ? 'Try a different keyword.'
                  : 'Create your first note to start writing.'}
              </p>
            </div>
          ) : (
            notes.map((note) => {
              const isActive = note.id === activeNoteId;
              const isEditing = note.id === editingNoteId;
              const preview = stripHtml(note.content) || 'No content';

              return (
                <div
                  key={note.id}
                  role="listitem"
                  className={`note-list-item ${isActive ? 'is-active' : ''}`}
                  onClick={() => {
                    if (isEditing) return;
                    onSelectNote(note.id);
                    onClose();
                  }}
                  onContextMenu={(e) => handleContextMenu(e, note)}
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (!isEditing && (e.key === 'Enter' || e.key === ' ')) {
                      e.preventDefault();
                      onSelectNote(note.id);
                      onClose();
                    }
                  }}
                >
                  <div className="note-item-top">
                    {isEditing ? (
                      <input
                        ref={renameInputRef}
                        type="text"
                        className="note-rename-input"
                        value={editingTitle}
                        onChange={(e) => setEditingTitle(e.target.value)}
                        onClick={(e) => e.stopPropagation()}
                        onBlur={() => commitRename(note)}
                        onKeyDown={(e) => {
                          e.stopPropagation();
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            commitRename(note);
                          } else if (e.key === 'Escape') {
                            e.preventDefault();
                            cancelRename();
                          }
                        }}
                        aria-label="Rename note"
                      />
                    ) : (
                      <span className="note-item-title">
                        {note.title?.trim() || 'Untitled note'}
                      </span>
                    )}
                    <span className="note-item-date">
                      {formatRelativeDate(note.updated_at)}
                    </span>
                  </div>
                  <p className="note-item-preview">{preview}</p>
                </div>
              );
            })
          )}
        </div>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-avatar" aria-hidden="true">
              {getUserInitials(user?.name)}
            </div>
            <div className="sidebar-user-info">
              <span className="sidebar-user-name">{user?.name}</span>
              <span className="sidebar-user-email">{user?.email}</span>
            </div>
          </div>

          <button
            type="button"
            className="sidebar-logout-btn"
            onClick={onLogout}
            title="Sign out"
            aria-label="Sign out"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
          </button>
        </div>
      </aside>

      {contextMenu && (
        <div
          ref={menuRef}
          className="note-context-menu"
          style={{ top: contextMenu.y, left: contextMenu.x }}
          role="menu"
          aria-label="Note actions"
        >
          <button
            type="button"
            role="menuitem"
            className="note-context-item"
            onClick={() => startRename(contextMenu.note)}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
            </svg>
            <span>Edit title</span>
          </button>

          <button
            type="button"
            role="menuitem"
            className="note-context-item"
            onClick={() => {
              const target = contextMenu.note;
              setContextMenu(null);
              onDuplicateNote(target);
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
            </svg>
            <span>Duplicate</span>
          </button>

          <div className="note-context-divider" aria-hidden="true" />

          <button
            type="button"
            role="menuitem"
            className="note-context-item is-danger"
            onClick={() => {
              const targetId = contextMenu.note.id;
              setContextMenu(null);
              onDeleteNote(targetId);
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
              <path d="M10 11v6" />
              <path d="M14 11v6" />
              <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
            </svg>
            <span>Delete</span>
          </button>
        </div>
      )}
    </>
  );
}
