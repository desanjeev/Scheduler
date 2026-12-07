/* ── Scheduler App — shell, nav, toolbar, view switching ───────── */

const { useState, useEffect, useRef } = React;

/* Left icon sidebar (replica of screenshot's rail) */
function LeftRail() {
  const top = [
    { icon: 'home', id: 'home' },
    { icon: 'users', id: 'users' },
    { icon: 'briefcase', id: 'briefcase' },
    { icon: 'calendar-check', id: 'calendar', active: true },
    { icon: 'link', id: 'link' },
    { icon: 'archive', id: 'archive' },
  ];
  const bottom = [
    { icon: 'file-text', id: 'files' },
    { icon: 'clipboard-list', id: 'clip' },
    { icon: 'megaphone', id: 'meg' },
    { icon: 'dollar-sign', id: 'dollar' },
    { icon: 'settings', id: 'settings' },
    { icon: 'bell', id: 'bell' },
  ];
  return (
    <aside style={{
      width: 56, background: '#fff',
      borderRight: '1px solid var(--color-border)',
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      padding: '12px 0',
      flexShrink: 0,
    }}>
      {/* Logo tile */}
      <div style={{
        width: 32, height: 32, borderRadius: 6,
        background: 'var(--color-zinc-900)', color: '#fff',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        marginBottom: 16, fontWeight: 700, fontSize: 14,
      }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="18" height="18" rx="2"/>
          <path d="M9 9h6v6H9z" fill="currentColor"/>
        </svg>
      </div>
      {top.map(it => (
        <div key={it.id} className={'nav-item' + (it.active ? ' active' : '')} style={{ marginBottom: 4 }}>
          <i data-lucide={it.icon} style={{ width: 18, height: 18 }}></i>
        </div>
      ))}
      <div style={{ flex: 1 }}/>
      {bottom.map(it => (
        <div key={it.id} className="nav-item" style={{ marginBottom: 4 }}>
          <i data-lucide={it.icon} style={{ width: 18, height: 18 }}></i>
        </div>
      ))}
    </aside>
  );
}

/* Top bar — breadcrumb + profile */
function TopBar() {
  return (
    <div style={{
      height: 52, background: '#fff',
      borderBottom: '1px solid var(--color-border)',
      display: 'flex', alignItems: 'center',
      padding: '0 20px',
    }}>
      <button className="btn-icon" style={{ width: 30, height: 30, border: 'none' }}>
        <i data-lucide="panel-left" style={{ width: 16, height: 16 }}></i>
      </button>
      <div style={{ marginLeft: 10, fontSize: 13, color: 'var(--color-fg-muted)', fontWeight: 500 }}>
        Work Order Management <span style={{ color: 'var(--color-fg-subtle)', margin: '0 6px' }}>/</span>
        <span style={{ color: 'var(--color-fg)' }}>Scheduler</span>
      </div>
      <div style={{ flex: 1 }}/>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <button className="btn-icon" style={{ width: 30, height: 30, border: 'none' }}>
          <i data-lucide="sun" style={{ width: 16, height: 16 }}></i>
        </button>
        <button className="btn-icon" style={{ width: 30, height: 30, border: 'none' }}>
          <i data-lucide="bell" style={{ width: 16, height: 16 }}></i>
        </button>
        <div style={{
          width: 30, height: 30, borderRadius: '50%',
          background: 'var(--color-zinc-200)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: 'var(--color-fg-muted)',
        }}>
          <i data-lucide="user" style={{ width: 16, height: 16 }}></i>
        </div>
      </div>
    </div>
  );
}

/* Page header — title + tabs + "Create Task" */
function PageHeader({ tab, setTab }) {
  return (
    <div style={{ padding: '20px 28px 0', background: '#fff' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 20, marginBottom: 8 }}>
        <div style={{ fontSize: 26, fontWeight: 700, letterSpacing: '-0.02em', color: 'var(--color-fg)' }}>
          Task Scheduler
        </div>
        <button className="btn-primary">
          <i data-lucide="plus" style={{ width: 14, height: 14 }}></i>
          Create Task
        </button>
      </div>
      <div style={{ display: 'flex', borderBottom: '1px solid var(--color-border)' }}>
        {['Calendar','List','Timeline','Board'].map(t => (
          <button
            key={t}
            className={'tab' + (tab === t ? ' active' : '')}
            onClick={() => setTab(t)}
          >{t}</button>
        ))}
      </div>
    </div>
  );
}

/* Toolbar — today, arrows, date label, search, filter, view select, check routes */
function Toolbar({ view, setView, date, setDate, goToday, groupOpen, setGroupOpen, routePanelOpen, onCheckRoutes }) {
  const nav = (dir) => {
    if (view === 'Day')   setDate(addDays(date, dir));
    else if (view === 'Week') setDate(addDays(date, dir * 7));
    else setDate(new Date(date.getFullYear(), date.getMonth() + dir, 1));
  };
  const label = (() => {
    if (view === 'Day') {
      return ord(date.getDate()) + ' ' + MONTH_SHORT[date.getMonth()] + ' ' + date.getFullYear();
    }
    if (view === 'Week') {
      const s = weekStart(date), e = addDays(s, 6);
      return ord(s.getDate()) + ' ' + MONTH_SHORT[s.getMonth()] + ' – ' + ord(e.getDate()) + ' ' + MONTH_SHORT[e.getMonth()];
    }
    return MONTH_LONG[date.getMonth()] + ' ' + date.getFullYear();
  })();

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 10,
      padding: '14px 28px',
      background: '#fff',
      borderBottom: '1px solid var(--color-border)',
    }}>
      {/* Team/group toggle (avatar cluster) */}
      <button
        className={'btn-icon' + (groupOpen ? ' active' : '')}
        onClick={() => setGroupOpen(!groupOpen)}
        style={{ position: 'relative', width: 38 }}
        title="Group by technician"
      >
        <i data-lucide="users" style={{ width: 16, height: 16 }}></i>
        <span style={{
          position: 'absolute', top: 4, right: 4,
          width: 7, height: 7, borderRadius: '50%',
          background: 'var(--color-brand-500)',
          border: '1.5px solid #fff',
        }}/>
      </button>

      <button className="btn-text" onClick={goToday}>Today</button>

      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        <button className="btn-icon" onClick={() => nav(-1)} aria-label="Previous">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
        </button>
        <div style={{ minWidth: 165, padding: '0 8px', fontSize: 13, fontWeight: 500, color: 'var(--color-fg)', letterSpacing: '-0.005em' }}>
          {label}
        </div>
        <button className="btn-icon" onClick={() => nav(1)} aria-label="Next">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
        </button>
      </div>

      <div style={{ flex: 1 }}/>

      <button className="btn-icon" aria-label="Search">
        <i data-lucide="search" style={{ width: 15, height: 15 }}></i>
      </button>
      <button className="btn-icon" aria-label="Filter">
        <i data-lucide="filter" style={{ width: 15, height: 15 }}></i>
      </button>

      {/* View switcher (dropdown-style) */}
      <div style={{ display: 'flex', padding: 2, background: 'var(--color-zinc-100)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)' }}>
        {['Day', 'Week', 'Month'].map(v => (
          <button
            key={v}
            onClick={() => setView(v)}
            style={{
              height: 26, padding: '0 12px', fontSize: 12, fontWeight: 500,
              border: 'none', borderRadius: 4,
              background: view === v ? '#fff' : 'transparent',
              color: view === v ? 'var(--color-fg)' : 'var(--color-fg-subtle)',
              cursor: 'pointer',
              boxShadow: view === v ? '0 1px 2px rgba(0,0,0,0.08)' : 'none',
              fontFamily: 'var(--font-sans)',
              transition: 'all var(--dur-fast) var(--ease-out)',
            }}
          >
            {v}
          </button>
        ))}
      </div>

      {/* Check Routes button */}
      <button
        onClick={() => { if (view !== 'Day') setView('Day'); onCheckRoutes && onCheckRoutes(); }}
        style={{
          height: 30, padding: '0 12px',
          background: routePanelOpen ? 'var(--color-brand-600)' : '#fff',
          color: routePanelOpen ? '#fff' : 'var(--color-fg)',
          border: routePanelOpen ? 'none' : '1px solid var(--color-border-strong)',
          borderRadius: 6, fontSize: 12, fontWeight: 500,
          cursor: 'pointer', fontFamily: 'inherit',
          display: 'inline-flex', alignItems: 'center', gap: 6,
          transition: 'all var(--dur-fast) var(--ease-out)',
          boxShadow: routePanelOpen ? '0 1px 4px rgba(14,116,144,0.25)' : 'none',
        }}
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="3 11 22 2 13 21 11 13 3 11"/>
        </svg>
        Check Routes
      </button>

    </div>
  );
}

/* Status legend (compact, sits under the calendar) */
function StatusLegend() {
  return (
    <div style={{
      padding: '12px 28px',
      background: '#fff',
      borderTop: '1px solid var(--color-border)',
      display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap',
      position: 'sticky',
      bottom: 0,
      zIndex: 20,
      boxShadow: '0 -4px 16px -6px rgba(0,0,0,0.06)',
    }}>
      <span style={{ fontSize: 10, fontWeight: 600, color: 'var(--color-fg-subtle)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
        Status
      </span>
      {/* Group 1 — Active statuses */}
      {['upcoming','awaiting','clocked-in','clocked-out','open'].map(k => <StatusChip key={k} status={k} />)}

      <span style={{ width: 1, height: 14, background: 'var(--color-border)', flexShrink: 0, margin: '0 2px' }}/>

      {/* Group 2 — Terminal statuses */}
      {['canceled','missed','closed'].map(k => <StatusChip key={k} status={k} />)}

      <span style={{ width: 1, height: 14, background: 'var(--color-border)', flexShrink: 0, margin: '0 2px' }}/>

      {/* Group 3 — Assignment + visual indicators */}
      <StatusChip status="unassigned" />
      {/* Flex window chip */}
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
        <span style={{
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          width: 18, height: 18, borderRadius: 3,
          background: 'repeating-linear-gradient(45deg,rgba(34,197,94,0.15) 0px,rgba(34,197,94,0.15) 3px,transparent 3px,transparent 9px)',
          border: '1px dashed rgba(34,197,94,0.52)',
          flexShrink: 0,
        }}>
          <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="rgba(34,197,94,0.85)" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
          </svg>
        </span>
        <span style={{ fontSize: 11, fontWeight: 500, color: 'rgba(34,197,94,0.85)', letterSpacing: '-0.005em' }}>Flex window</span>
      </span>
      {/* Drive time chip */}
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
        <span style={{
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          width: 18, height: 18, borderRadius: 3,
          background: 'repeating-linear-gradient(45deg,rgba(59,130,246,0.15) 0px,rgba(59,130,246,0.15) 3px,transparent 3px,transparent 9px)',
          border: '1px dashed rgba(59,130,246,0.42)',
          flexShrink: 0,
        }}>
          <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="rgba(59,130,246,0.85)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="1" y="3" width="15" height="13" rx="2"/><path d="M16 8h4l3 3v5h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>
          </svg>
        </span>
        <span style={{ fontSize: 11, fontWeight: 500, color: 'rgba(59,130,246,0.85)', letterSpacing: '-0.005em' }}>Drive time</span>
      </span>
    </div>
  );
}

/* Root app */
function App() {
  const [tab, setTab] = useState('Calendar');
  const [view, setView] = useState(() => localStorage.getItem('ts.view') || 'Day');
  const [date, setDate] = useState(() => {
    const saved = localStorage.getItem('ts.date');
    return saved ? new Date(saved) : new Date(TODAY);
  });
  const [tasks, setTasks] = useState(() => {
    try {
      const saved = localStorage.getItem('ts.tasks.v3');
      if (saved) {
        const parsed = JSON.parse(saved);
        // Migrate: if a cached task is missing flex fields that exist in the
        // seed data (added after the cache was written), merge them in so
        // the flex-window feature works without losing user changes.
        return parsed.map(t => {
          if (t.flexStart !== undefined) return t; // already has flex data
          const seed = TASKS.find(s => s.id === t.id);
          return seed ? { ...t, flexStart: seed.flexStart ?? null, flexEnd: seed.flexEnd ?? null } : t;
        });
      }
    } catch {}
    return TASKS;
  });
  // Keep global in sync with state so helpers see live data
  setCurrentTasks(tasks);
  useEffect(() => { localStorage.setItem('ts.tasks.v3', JSON.stringify(tasks)); }, [tasks]);

  const [groupOpen, setGroupOpen] = useState(true);
  const [modalTask, setModalTask] = useState(null);
  const [createCtx, setCreateCtx] = useState(null); // {tech, date, start}
  const [toast, setToast] = useState(null); // {msg, undo}
  const [groups, setGroups] = useState({ unassigned: true, techs: true });
  const toggleGroup = (key) => setGroups(prev => ({ ...prev, [key]: !prev[key] }));
  // { [techId]: { date: string, snapshot: Task[] } } — persists which techs are marked out
  const [markedOut, setMarkedOut] = useState({});
  const [routePanelOpen, setRoutePanelOpen] = useState(false);

  const [addrModes, setAddrModes] = useState(() => {
    const out = {};
    TECHS.forEach(t => { out[t.id] = 'office'; });
    return out;
  });

  useEffect(() => {
    if (window.lucide) window.lucide.createIcons();
  });

  useEffect(() => { localStorage.setItem('ts.view', view); }, [view]);
  useEffect(() => { localStorage.setItem('ts.date', date.toISOString()); }, [date]);

  // Collapse TopBar + PageHeader when the calendar scrolls vertically, so
  // the timeline takes the full viewport. We listen in capture phase on the
  // main column — scroll events don't bubble, but they DO reach capture
  // listeners on ancestors. This way we don't have to re-bind when the
  // .scroll-x element is replaced on view/date change.
  const mainColRef = useRef(null);
  useEffect(() => {
    const col = mainColRef.current;
    if (!col) return;
    const apply = (scrollTop) => {
      col.classList.toggle('scroll-collapsed', scrollTop > 12);
    };
    const onScroll = (e) => {
      const t = e.target;
      if (!(t instanceof Element) || !t.classList || !t.classList.contains('scroll-x')) return;
      apply(t.scrollTop);
    };
    col.addEventListener('scroll', onScroll, true);
    // Also poll so programmatic scrollTop changes and edge cases where the
    // scroll event didn't fire still update the collapse state.
    const poll = setInterval(() => {
      const sx = col.querySelector('.scroll-x');
      if (sx) apply(sx.scrollTop);
    }, 250);
    return () => {
      col.removeEventListener('scroll', onScroll, true);
      clearInterval(poll);
    };
  }, []);

  const setAddrMode = (techId, mode) => {
    setAddrModes(prev => ({ ...prev, [techId]: mode }));
  };

  /* Mark Out / Mark In toggle — unassigns all tasks for a tech on a given date, or restores them */
  const markOutTech = (techId, date) => {
    const dateStr = fmtDate(date);
    const tech = TECHS.find(t => t.id === techId);
    const alreadyOut = markedOut[techId]?.date === dateStr;

    if (alreadyOut) {
      // ── Mark In: restore snapshot ──
      const snapshot = markedOut[techId].snapshot;
      setTasks(ts => ts.map(t => {
        const orig = snapshot.find(o => o.id === t.id);
        return orig ?? t;
      }));
      setMarkedOut(prev => { const n = { ...prev }; delete n[techId]; return n; });
      showToast(`${tech?.name ?? techId} marked back in · tasks restored`);
    } else {
      // ── Mark Out: snapshot + unassign ──
      const affected = tasks.filter(t => t.tech === techId && t.date === dateStr);
      if (!affected.length) {
        showToast(`${tech?.name ?? techId} has no tasks today`);
        return;
      }
      const snapshot = affected.map(t => ({ ...t }));
      setTasks(ts => ts.map(t =>
        t.tech === techId && t.date === dateStr
          ? { ...t, tech: null, status: 'unassigned' }
          : t
      ));
      setMarkedOut(prev => ({ ...prev, [techId]: { date: dateStr, snapshot } }));
      showToast(`${tech?.name ?? techId} marked out · ${affected.length} task${affected.length !== 1 ? 's' : ''} unassigned`);
    }
  };

  /* Mutations with undo toast */
  const updateTask = (id, patch, undoMsg) => {
    const prev = tasks.find(t => t.id === id);
    setTasks(ts => ts.map(t => t.id === id ? { ...t, ...patch } : t));
    if (undoMsg && prev) {
      const before = { ...prev };
      showToast(undoMsg, () => setTasks(ts => ts.map(t => t.id === id ? before : t)));
    }
  };
  const createTask = (t) => {
    const task = { id: nextTaskId(), ...t };
    setTasks(ts => [...ts, task]);
    showToast(`Created "${task.title}"`, () => setTasks(ts => ts.filter(x => x.id !== task.id)));
  };
  const showToast = (msg, undo) => {
    setToast({ msg, undo });
    setTimeout(() => setToast(t => (t && t.msg === msg) ? null : t), 5000);
  };

  /* Apply optimized schedule — batch-update start times, offer undo */
  const applyOptimization = (updates) => {
    const before = updates.map(u => ({ id: u.id, oldStart: u.oldStart }));
    setTasks(ts => ts.map(t => {
      const u = updates.find(x => x.id === t.id);
      return u ? { ...t, start: u.newStart } : t;
    }));
    showToast(
      `Auto-sequence applied · ${updates.length} task${updates.length !== 1 ? 's' : ''} rescheduled`,
      () => setTasks(ts => ts.map(t => {
        const b = before.find(x => x.id === t.id);
        return b ? { ...t, start: b.oldStart } : t;
      }))
    );
  };

  const goToday = () => setDate(new Date(TODAY));
  const handleDayClick = (d) => { setDate(d); setView('Day'); };

  const body = tab !== 'Calendar' ? (
    <div style={{ padding: 48, textAlign: 'center', color: 'var(--color-fg-subtle)', fontSize: 14, background: '#fff', minHeight: 400 }}>
      <i data-lucide="construction" style={{ width: 32, height: 32, marginBottom: 12 }}></i>
      <div style={{ fontSize: 15, fontWeight: 500, color: 'var(--color-fg)', marginBottom: 4 }}>
        {tab} view
      </div>
      <div>This view is not part of the current design scope.</div>
    </div>
  ) : (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
      <Toolbar
        view={view} setView={setView}
        date={date} setDate={setDate}
        goToday={goToday}
        groupOpen={groupOpen} setGroupOpen={setGroupOpen}
        routePanelOpen={routePanelOpen}
        onCheckRoutes={() => setRoutePanelOpen(o => !o)}
      />
      {/* Calendar + Route panel side-by-side */}
      <div style={{ flex: 1, display: 'flex', minHeight: 0, overflow: 'hidden' }}>
        {/* Calendar column */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, minHeight: 0, overflow: 'hidden' }}>
          {view === 'Day'   && <DayView   date={date} addrModes={addrModes} setAddrMode={setAddrMode} onCardClick={setModalTask} groups={groups} toggleGroup={toggleGroup} updateTask={updateTask} onCreateAt={setCreateCtx} onMarkOut={markOutTech} markedOut={markedOut} />}
          {view === 'Week'  && <WeekView  date={date} addrModes={addrModes} setAddrMode={setAddrMode} onCardClick={setModalTask} onDayClick={handleDayClick} groups={groups} toggleGroup={toggleGroup} updateTask={updateTask} onCreateAt={setCreateCtx} />}
          {view === 'Month' && <MonthView date={date} onDayClick={handleDayClick} onCardClick={setModalTask} />}
          <StatusLegend />
        </div>
        {/* Route panel */}
        {routePanelOpen && (
          <RoutePanel
            tasks={tasks}
            date={date}
            onClose={() => setRoutePanelOpen(false)}
            onApply={applyOptimization}
            showToast={showToast}
          />
        )}
      </div>
    </div>
  );

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: 'var(--color-bg-subtle)' }}>
      <LeftRail />
      <div ref={mainColRef} style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, minHeight: 0 }}>
        <div className="collapsible-chrome">
          <TopBar />
          <PageHeader tab={tab} setTab={setTab} />
        </div>
        {body}
      </div>
      {modalTask && <TaskDetailModal task={modalTask} onClose={() => setModalTask(null)} />}
      {createCtx && <CreateTaskModal ctx={createCtx} onClose={() => setCreateCtx(null)} onCreate={(t) => { createTask(t); setCreateCtx(null); }} />}
      {toast && <UndoToast toast={toast} onDismiss={() => setToast(null)} />}
      <LocationMapOverlay />
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
