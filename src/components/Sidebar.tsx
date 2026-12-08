import { useEffect } from 'react';
import {
  LayoutDashboard,
  Library,
  GitBranch,
  Scale,
  Layers,
  Combine,
  Copy,
  ListChecks,
  GraduationCap,
  Bookmark,
  TrendingUp,
  ShieldCheck,
  Settings as SettingsIcon,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Sun,
  Moon,
  X,
} from 'lucide-react';
import { counts } from '../lib/data';

export type SectionId =
  | 'dashboard'
  | 'library'
  | 'elements'
  | 'distinctions'
  | 'stages'
  | 'absorption'
  | 'flashcards'
  | 'practice'
  | 'focus'
  | 'bookmarks'
  | 'progress'
  | 'evidence'
  | 'settings';

export const SECTIONS: {
  id: SectionId;
  label: string;
  icon: typeof LayoutDashboard;
  count?: number;
}[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'library', label: 'Crime Library', icon: Library, count: counts.crimes },
  { id: 'elements', label: 'Elements Explorer', icon: GitBranch, count: counts.modes },
  { id: 'distinctions', label: 'Crime Distinctions', icon: Scale, count: counts.distinctions },
  { id: 'stages', label: 'Stages of Execution', icon: Layers },
  { id: 'absorption', label: 'Absorption & Complex', icon: Combine },
  { id: 'flashcards', label: 'Flashcards', icon: Copy },
  { id: 'practice', label: 'Practice Questions', icon: ListChecks, count: counts.practice },
  { id: 'focus', label: "Professor's Exam Focus", icon: GraduationCap, count: counts.vallente },
  { id: 'bookmarks', label: 'Bookmarks & Difficult', icon: Bookmark },
  { id: 'progress', label: 'Progress Tracker', icon: TrendingUp },
  { id: 'evidence', label: 'Evidence & Sources', icon: ShieldCheck },
  { id: 'settings', label: 'Settings', icon: SettingsIcon },
];

export function Sidebar({
  section,
  onNavigate,
  open,
  pinned,
  setPinned,
  onHoverStart,
  closeHover,
  mini,
  isMobile,
  theme,
  toggleTheme,
}: {
  section: SectionId;
  onNavigate: (s: SectionId) => void;
  open: boolean;
  pinned: boolean;
  setPinned: (v: boolean) => void;
  onHoverStart: () => void;
  closeHover: () => void;
  mini: boolean;
  isMobile: boolean;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    // no-op; kept so that focus behaviour stays predictable across remounts
  }, [open]);

  return (
    <>
      {isMobile && open ? (
        <div
          onClick={() => setPinned(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.42)',
            zIndex: 45,
          }}
        />
      ) : null}
      <nav
        className={`sidebar ${open ? 'open' : ''} ${!open && !isMobile && mini ? 'mini' : ''}`}
        aria-label="Primary navigation"
        onMouseEnter={() => {
          if (!isMobile) onHoverStart();
        }}
        onMouseLeave={() => {
          if (!isMobile && !pinned) closeHover();
        }}
      >
        <div className="sidebar-brand">
          <div className="mark">CL</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="title">Criminal Law Mastery</div>
            <div className="sub">Vallente · Book II</div>
          </div>
          {open && !isMobile ? (
            <button className="icon-btn" onClick={() => setPinned(false)} title="Collapse sidebar">
              <PanelLeftClose size={15} />
            </button>
          ) : null}
          {open && isMobile ? (
            <button className="icon-btn" onClick={() => setPinned(false)} title="Close menu">
              <X size={15} />
            </button>
          ) : null}
        </div>

        <div className="nav-list">
          {SECTIONS.map((s) => {
            const Icon = s.icon;
            return (
              <button
                key={s.id}
                className={`nav-item ${section === s.id ? 'active' : ''}`}
                onClick={() => {
                  onNavigate(s.id);
                  if (isMobile) setPinned(false);
                }}
                title={s.label}
              >
                <Icon size={16} style={{ flexShrink: 0 }} />
                <span className="nav-label">{s.label}</span>
                {s.count ? <span className="nav-count">{s.count}</span> : null}
              </button>
            );
          })}
        </div>

        <div className="sidebar-foot">
          <button
            className="icon-btn"
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
          </button>
          {!isMobile ? (
            <button
              className="icon-btn"
              onClick={() => setPinned(!pinned)}
              title={pinned ? 'Minimize sidebar' : 'Pin sidebar open'}
            >
              {pinned ? <PanelLeftClose size={15} /> : <PanelLeftOpen size={15} />}
            </button>
          ) : null}
          <span style={{ marginLeft: 'auto' }}>v1.0</span>
        </div>
      </nav>
    </>
  );
}

export function MenuButton({ onClick }: { onClick: () => void }) {
  return (
    <button className="icon-btn" onClick={onClick} title="Open menu" aria-label="Open menu">
      <Menu size={16} />
    </button>
  );
}
