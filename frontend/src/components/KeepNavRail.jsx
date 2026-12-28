export default function KeepNavRail({
  activeTab,
  onSelectTab,
  totalCount,
  pinnedCount,
  collapsed,
  mobileOpen,
  onCloseMobile,
}) {
  return (
    <>
      {mobileOpen && (
        <div
          className="keep-nav-backdrop"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`keep-nav-rail ${collapsed ? 'is-collapsed' : ''} ${mobileOpen ? 'is-mobile-open' : ''}`}
        aria-label="Notes sections"
      >
        <nav className="keep-nav-list">
          <button
            type="button"
            className={`keep-nav-item ${activeTab === 'all' ? 'is-active' : ''}`}
            onClick={() => {
              onSelectTab('all');
              onCloseMobile();
            }}
            title="Notes"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 18h6" />
              <path d="M10 22h4" />
              <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14" />
            </svg>
            <span className="keep-nav-label">Notes</span>
            <span className="keep-nav-badge">{totalCount}</span>
          </button>

          <button
            type="button"
            className={`keep-nav-item ${activeTab === 'pinned' ? 'is-active' : ''}`}
            onClick={() => {
              onSelectTab('pinned');
              onCloseMobile();
            }}
            title="Pinned"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 17v5" />
              <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
            </svg>
            <span className="keep-nav-label">Pinned</span>
            {pinnedCount > 0 && <span className="keep-nav-badge">{pinnedCount}</span>}
          </button>
        </nav>
      </aside>
    </>
  );
}
