import { useCallback, useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { Sidebar, MenuButton, SECTIONS, type SectionId } from './components/Sidebar';
import { useEdgeHover, useIsMobile } from './lib/hooks';
import { usePersistentState } from './lib/storage';
import Dashboard from './views/Dashboard';
import CrimeLibrary from './views/CrimeLibrary';
import ElementsExplorer from './views/ElementsExplorer';
import Distinctions from './views/Distinctions';
import Stages from './views/Stages';
import Absorption from './views/Absorption';
import Flashcards from './views/Flashcards';
import Practice from './views/Practice';
import ProfessorFocusView from './views/ProfessorFocus';
import Bookmarks from './views/Bookmarks';
import Progress from './views/Progress';
import Evidence from './views/Evidence';
import SettingsView from './views/Settings';
import CommandPalette from './views/CommandPalette';

export interface NavTarget {
  section: SectionId;
  crimeId?: string;
  index?: number;
}

export default function App() {
  const isMobile = useIsMobile();
  const [theme, setTheme] = usePersistentState<'light' | 'dark'>('theme', 'light');
  const [pinned, setPinned] = useState(false);
  const [section, setSection] = useState<SectionId>('dashboard');
  const [target, setTarget] = useState<NavTarget | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);

  // Hover intent: the pointer entering the left-edge band expands the sidebar.
  // It stays expanded while the pointer remains over the sidebar, and collapses
  // when the pointer leaves (unless the user pinned it with the menu button).
  const [hovering, setHovering] = useState(false);
  const nearEdge = useEdgeHover(10, isMobile);

  const open = pinned || (!isMobile && (hovering || nearEdge));

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      }
      if (e.key === 'Escape') setPaletteOpen(false);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const navigate = useCallback((t: NavTarget) => {
    setSection(t.section);
    setTarget(t);
    if (isMobile) setPinned(false);
  }, [isMobile]);

  const currentHeader = SECTIONS.find((s) => s.id === section);

  const body = (() => {
    switch (section) {
      case 'dashboard':
        return <Dashboard onNavigate={navigate} />;
      case 'library':
        return <CrimeLibrary initialCrimeId={target?.crimeId} initialIndex={target?.index} />;
      case 'elements':
        return <ElementsExplorer initialCrimeId={target?.crimeId} />;
      case 'distinctions':
        return <Distinctions initialId={target?.crimeId} />;
      case 'stages':
        return <Stages initialCrimeId={target?.crimeId} />;
      case 'absorption':
        return <Absorption />;
      case 'flashcards':
        return <Flashcards initialCrimeId={target?.crimeId} />;
      case 'practice':
        return <Practice initialId={target?.crimeId} />;
      case 'focus':
        return <ProfessorFocusView initialCrimeId={target?.crimeId} />;
      case 'bookmarks':
        return <Bookmarks onNavigate={navigate} />;
      case 'progress':
        return <Progress onNavigate={navigate} />;
      case 'evidence':
        return <Evidence onGo={(x) => navigate({ section: x })} />;
      case 'settings':
        return <SettingsView theme={theme} setTheme={setTheme} />;
      default:
        return null;
    }
  })();

  return (
    <div className="app-shell">
      {!isMobile ? <div className="edge-hover" aria-hidden /> : null}
      <Sidebar
        section={section}
        onNavigate={(s) => navigate({ section: s })}
        open={open}
        pinned={pinned}
        setPinned={(v) => {
          setPinned(v);
          if (!v) setHovering(false);
        }}
        onHoverStart={() => setHovering(true)}
        closeHover={() => setHovering(false)}
        mini
        isMobile={isMobile}
        theme={theme}
        toggleTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      />
      <div className="main" data-sidebar-open={open ? 'true' : 'false'}>
        <header className="topbar">
          <MenuButton onClick={() => setPinned(!pinned)} />
          <h1>{currentHeader?.label ?? 'Criminal Law Mastery'}</h1>
          <button
            className="searchbar"
            style={{ maxWidth: 280, cursor: 'pointer' }}
            onClick={() => setPaletteOpen(true)}
            title="Quick jump (Ctrl/Cmd + K)"
          >
            <Search size={15} style={{ color: 'var(--text-mute)' }} />
            <span className="muted" style={{ flex: 1, textAlign: 'left', fontSize: 13 }}>
              Jump to a crime…
            </span>
            <span className="kbd">⌘K</span>
          </button>
          <button
            className="icon-btn"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            title="Toggle theme"
          >
            {theme === 'dark' ? '☀' : '☾'}
          </button>
        </header>
        <main className="content">{body}</main>
      </div>
      {paletteOpen ? (
        <CommandPalette
          onClose={() => setPaletteOpen(false)}
          onNavigate={(t) => {
            navigate(t);
            setPaletteOpen(false);
          }}
        />
      ) : null}
    </div>
  );
}
