import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { createNote, deleteNote, getNotes, updateNote } from '../api/notes';
import KeepHeader from '../components/KeepHeader';
import KeepNavRail from '../components/KeepNavRail';
import KeepComposer from '../components/KeepComposer';
import KeepNoteCard from '../components/KeepNoteCard';
import KeepNoteModal from '../components/KeepNoteModal';
import BrandLogo from '../components/BrandLogo';
import { stripHtml } from '../utils/noteHelpers';
import '../styles/dashboard.css';

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const pinnedStorageKey = `keep_pinned_${user?.id || 'default'}`;

  const [notes, setNotes] = useState([]);
  const [pinnedIds, setPinnedIds] = useState(() => {
    try {
      const raw = localStorage.getItem(pinnedStorageKey);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'pinned'
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'
  const [searchQuery, setSearchQuery] = useState('');
  const [navCollapsed, setNavCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [selectedNoteId, setSelectedNoteId] = useState(null);
  const [contextMenu, setContextMenu] = useState(null); // { note, x, y }

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');

  const menuRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(pinnedStorageKey, JSON.stringify(pinnedIds));
    } catch {
      // Ignore storage errors
    }
  }, [pinnedIds, pinnedStorageKey]);

  const fetchAllNotes = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    setError('');
    try {
      const fetched = await getNotes();
      setNotes(fetched);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load notes.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchAllNotes(false);
  }, [fetchAllNotes]);

  useEffect(() => {
    if (!contextMenu) return;
    function handleOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setContextMenu(null);
      }
    }
    function handleEsc(e) {
      if (e.key === 'Escape') setContextMenu(null);
    }
    window.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      window.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [contextMenu]);

  function togglePin(noteId) {
    setPinnedIds((prev) =>
      prev.includes(noteId) ? prev.filter((id) => id !== noteId) : [noteId, ...prev]
    );
  }

  async function handleCreateNote({ title, content, pinned }) {
    if (creating) return;
    setCreating(true);
    setError('');
    try {
      const created = await createNote({ title, content });
      setNotes((prev) => [created, ...prev]);
      if (pinned) {
        setPinnedIds((prev) => [created.id, ...prev]);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create note.');
    } finally {
      setCreating(false);
    }
  }

  const handleUpdateNote = useCallback(async (noteId, { title, content }) => {
    setError('');
    const updated = await updateNote(noteId, { title, content });
    setNotes((prev) => {
      const next = prev.map((n) => (n.id === noteId ? updated : n));
      next.sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
      return next;
    });
    return updated;
  }, []);

  async function handleDuplicateNote(sourceNote) {
    if (!sourceNote || creating) return;
    setCreating(true);
    setError('');
    try {
      const baseTitle = sourceNote.title?.trim() || 'Untitled note';
      const created = await createNote({
        title: `${baseTitle} (Copy)`,
        content: sourceNote.content || '',
      });
      setNotes((prev) => [created, ...prev]);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to duplicate note.');
    } finally {
      setCreating(false);
    }
  }

  async function handleDeleteNote(noteId) {
    setError('');
    try {
      await deleteNote(noteId);
      setNotes((prev) => prev.filter((n) => n.id !== noteId));
      setPinnedIds((prev) => prev.filter((id) => id !== noteId));
      if (selectedNoteId === noteId) {
        setSelectedNoteId(null);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete note.');
    }
  }

  function handleCardContextMenu(e, note) {
    e.preventDefault();
    const menuWidth = 176;
    const menuHeight = 172;
    const x = Math.min(e.clientX, window.innerWidth - menuWidth - 8);
    const y = Math.min(e.clientY, window.innerHeight - menuHeight - 8);
    setContextMenu({ note, x, y });
  }

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return notes.filter((note) => {
      if (activeTab === 'pinned' && !pinnedIds.includes(note.id)) return false;
      if (!q) return true;
      const titleMatch = (note.title || '').toLowerCase().includes(q);
      const contentMatch = stripHtml(note.content).toLowerCase().includes(q);
      return titleMatch || contentMatch;
    });
  }, [notes, activeTab, pinnedIds, searchQuery]);

  const pinnedNotes = useMemo(
    () => filteredNotes.filter((n) => pinnedIds.includes(n.id)),
    [filteredNotes, pinnedIds]
  );

  const otherNotes = useMemo(
    () => filteredNotes.filter((n) => !pinnedIds.includes(n.id)),
    [filteredNotes, pinnedIds]
  );

  const selectedNote = useMemo(
    () => notes.find((n) => n.id === selectedNoteId) || null,
    [notes, selectedNoteId]
  );

  if (loading) {
    return (
      <div className="auth-page">
        <div className="auth-backdrop" aria-hidden="true">
          <div className="auth-blob auth-blob-1" />
          <div className="auth-blob auth-blob-2" />
        </div>
        <div className="auth-loading-spinner" aria-label="Loading notes" />
      </div>
    );
  }

  return (
    <div className="keep-shell">
      <div className="workspace-backdrop" aria-hidden="true">
        <div className="workspace-blob workspace-blob-1" />
        <div className="workspace-blob workspace-blob-2" />
      </div>

      <KeepHeader
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        viewMode={viewMode}
        onToggleViewMode={() => setViewMode((v) => (v === 'grid' ? 'list' : 'grid'))}
        onRefresh={() => fetchAllNotes(true)}
        refreshing={refreshing}
        onToggleSidebar={() => {
          if (window.innerWidth <= 768) {
            setMobileNavOpen((o) => !o);
          } else {
            setNavCollapsed((c) => !c);
          }
        }}
        user={user}
        onLogout={handleLogout}
      />

      <div className="keep-body">
        <KeepNavRail
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          totalCount={notes.length}
          pinnedCount={notes.filter((n) => pinnedIds.includes(n.id)).length}
          collapsed={navCollapsed}
          mobileOpen={mobileNavOpen}
          onCloseMobile={() => setMobileNavOpen(false)}
        />

        <main className="keep-main" role="main">
          {error && (
            <div className="workspace-error" role="alert">
              <span>{error}</span>
              <button
                type="button"
                className="workspace-error-close"
                onClick={() => setError('')}
                aria-label="Dismiss error"
              >
                ×
              </button>
            </div>
          )}

          <KeepComposer onCreateNote={handleCreateNote} creating={creating} />

          {filteredNotes.length === 0 ? (
            <div className="keep-empty">
              <BrandLogo />
              <p className="keep-empty-title">
                {searchQuery
                  ? 'No matching notes'
                  : activeTab === 'pinned'
                    ? 'No pinned notes'
                    : 'Notes you add appear here'}
              </p>
              <p className="keep-empty-sub">
                {searchQuery
                  ? 'Try searching for a different keyword.'
                  : activeTab === 'pinned'
                    ? 'Pin important notes to keep them at the top.'
                    : 'Click "Take a note..." above to start writing.'}
              </p>
            </div>
          ) : (
            <div className="keep-board">
              {pinnedNotes.length > 0 && (
                <section className="keep-section" aria-label="Pinned notes">
                  <h2 className="keep-section-label">Pinned</h2>
                  <div className={viewMode === 'grid' ? 'keep-masonry' : 'keep-list-view'}>
                    {pinnedNotes.map((note) => (
                      <KeepNoteCard
                        key={note.id}
                        note={note}
                        isPinned
                        onOpen={(n) => setSelectedNoteId(n.id)}
                        onTogglePin={togglePin}
                        onDuplicate={handleDuplicateNote}
                        onDelete={handleDeleteNote}
                        onContextMenu={handleCardContextMenu}
                      />
                    ))}
                  </div>
                </section>
              )}

              {otherNotes.length > 0 && (
                <section className="keep-section" aria-label="Other notes">
                  {pinnedNotes.length > 0 && (
                    <h2 className="keep-section-label">Others</h2>
                  )}
                  <div className={viewMode === 'grid' ? 'keep-masonry' : 'keep-list-view'}>
                    {otherNotes.map((note) => (
                      <KeepNoteCard
                        key={note.id}
                        note={note}
                        isPinned={false}
                        onOpen={(n) => setSelectedNoteId(n.id)}
                        onTogglePin={togglePin}
                        onDuplicate={handleDuplicateNote}
                        onDelete={handleDeleteNote}
                        onContextMenu={handleCardContextMenu}
                      />
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}
        </main>
      </div>

      {selectedNote && (
        <KeepNoteModal
          note={selectedNote}
          isPinned={pinnedIds.includes(selectedNote.id)}
          onTogglePin={togglePin}
          onSave={handleUpdateNote}
          onDuplicate={handleDuplicateNote}
          onDelete={handleDeleteNote}
          onClose={() => setSelectedNoteId(null)}
        />
      )}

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
            onClick={() => {
              const targetId = contextMenu.note.id;
              setContextMenu(null);
              setSelectedNoteId(targetId);
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
            </svg>
            <span>Edit note</span>
          </button>

          <button
            type="button"
            role="menuitem"
            className="note-context-item"
            onClick={() => {
              const targetId = contextMenu.note.id;
              setContextMenu(null);
              togglePin(targetId);
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 17v5" />
              <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
            </svg>
            <span>{pinnedIds.includes(contextMenu.note.id) ? 'Unpin' : 'Pin note'}</span>
          </button>

          <button
            type="button"
            role="menuitem"
            className="note-context-item"
            onClick={() => {
              const target = contextMenu.note;
              setContextMenu(null);
              handleDuplicateNote(target);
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
              handleDeleteNote(targetId);
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
              <path d="M10 11v6" />
              <path d="M14 11v6" />
            </svg>
            <span>Delete</span>
          </button>
        </div>
      )}
    </div>
  );
}
