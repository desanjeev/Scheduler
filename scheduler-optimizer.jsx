/* ── Scheduler Optimizer ─────────────────────────────────────────── */

/* Statuses that pin a task in place — must never be moved */
const LOCKED_STATUSES = new Set(['clocked-in', 'clocked-out', 'closed', 'canceled', 'missed']);

/* Atlanta depot — matches MAP_DEPOT in scheduler-interactions */
const OPT_DEPOT = { lat: 33.7490, lng: -84.3880 };

/* Resolve a location name to real lat/lng.
   Falls back to depot so haversine always gets valid numbers. */
function realCoords(name) {
  const lc = window.LOCATION_COORDS || {};
  return lc[name] || OPT_DEPOT;
}

/* Haversine great-circle distance in km */
function haversineKm(a, b) {
  const R = 6371;
  const dLat = (b.lat - a.lat) * Math.PI / 180;
  const dLng = (b.lng - a.lng) * Math.PI / 180;
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(a.lat * Math.PI / 180) * Math.cos(b.lat * Math.PI / 180) *
    Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
}

/* Estimated drive time in hours: 40 km/h city average + 3-min fixed overhead */
function driveHoursBetween(fromName, toName) {
  const from = fromName === '__DEPOT__' ? OPT_DEPOT : realCoords(fromName);
  const to   = toName   === '__DEPOT__' ? OPT_DEPOT : realCoords(toName);
  return haversineKm(from, to) / 40 + 3 / 60;
}

/* Nearest-neighbour TSP over a task list, starting from a named origin */
function nearestNeighborOrder(tasks, startName) {
  if (!tasks.length) return [];
  const pool = [...tasks];
  const result = [];
  let curName = startName;
  while (pool.length) {
    const cur = curName === '__DEPOT__' ? OPT_DEPOT : realCoords(curName);
    let bestIdx = 0, bestDist = Infinity;
    pool.forEach((t, i) => {
      const d = haversineKm(cur, realCoords(t.location || 'TBD'));
      if (d < bestDist) { bestDist = d; bestIdx = i; }
    });
    result.push(pool[bestIdx]);
    curName = pool[bestIdx].location || 'TBD';
    pool.splice(bestIdx, 1);
  }
  return result;
}

/* Round up to nearest 15-min boundary (decimal hours) */
function snapUp15(h) { return Math.ceil(h * 4) / 4; }

/*
  A task is "movable" when ALL of the following hold:
    1. Its status is not in LOCKED_STATUSES
    2. It is not explicitly pinned (flexFixed !== true)
    3. It has a flex window (flexStart / flexEnd both present)
       — tasks without a flex window are fixed appointments; they hold their
         original start time and only participate as occupied blocks for routing.
*/
function isMovable(t) {
  return !LOCKED_STATUSES.has(t.status) &&
         t.flexFixed !== true &&
         t.flexStart != null &&
         t.flexEnd   != null;
}

/*
  Core per-tech optimizer.

  Inputs:
    tasks     — all tasks for this tech on this date, sorted by start asc
    techId    — tech identifier (reserved for future per-tech depot lookup)
    workStart — default 7  (7 AM)
    workEnd   — default 19 (7 PM)

  Output object:
    { status, schedule, conflicts, totalChanged }

  status values:
    'available'       — tech has no tasks
    'no_reorderable'  — all tasks are locked / fixed; nothing can move
    'optimized'       — at least one task moved, no unresolvable conflicts
    'conflicts'       — at least one task couldn't be placed (with/without other moves)
    'no_change'       — movable tasks exist but are already at their optimal slots
*/
function optimizeTechDay(tasks, techId, workStart, workEnd) {
  workStart = workStart ?? 7;
  workEnd   = workEnd   ?? 19;

  if (!tasks.length) {
    return { status: 'available', schedule: [], conflicts: [], totalChanged: 0 };
  }

  /* Separate into three buckets */
  const locked  = tasks.filter(t => LOCKED_STATUSES.has(t.status) || t.flexFixed === true);
  const fixed   = tasks.filter(t => !LOCKED_STATUSES.has(t.status) && t.flexFixed !== true && (t.flexStart == null || t.flexEnd == null));
  const movable = tasks.filter(t => isMovable(t));

  /* Rule: locked tasks whose duration crosses midnight stay in place but are flagged */
  const lockedConflicts = locked
    .filter(t => t.start + t.dur > 24)
    .map(t => ({ task: t, reason: 'Extends beyond day' }));

  /* Rule: single movable task → explicit depot → task → depot sequence */
  const routeNote = movable.length === 1
    ? `depot \u2192 ${movable[0].location || 'task'} \u2192 depot`
    : null;

  if (!movable.length) {
    /* Nothing to move — return everything as-is */
    const allFixed = [...locked, ...fixed].map(t => ({
      ...t, newStart: t.start, changed: false, isLocked: true, conflict: false,
    })).sort((a, b) => a.start - b.start);
    return { status: 'no_reorderable', schedule: allFixed, conflicts: lockedConflicts, totalChanged: 0, routeNote: null };
  }

  /* Occupied intervals: locked + fixed tasks hold their original times */
  const occupied = [...locked, ...fixed]
    .map(t => ({ s: t.start, e: t.start + t.dur, loc: t.location || 'TBD' }))
    .sort((a, b) => a.s - b.s);

  /* TSP ordering over movable tasks only (nearest-neighbour from depot) */
  const ordered = nearestNeighborOrder(movable, '__DEPOT__');

  const schedule  = [];
  const conflicts = [];

  let cursorEnd = workStart;
  let cursorLoc = '__DEPOT__';

  for (const task of ordered) {
    const taskLoc = task.location || 'TBD';

    /* Non-ideal: task already spans midnight */
    if (task.start + task.dur > 24) {
      conflicts.push({ task, reason: 'Extends beyond day' });
      schedule.push({ ...task, newStart: task.start, changed: false, isLocked: false, conflict: true });
      continue;
    }

    const driveH  = driveHoursBetween(cursorLoc, taskLoc);
    const winStart = task.flexStart;   // guaranteed non-null (movable)
    const winEnd   = task.flexEnd;     // guaranteed non-null
    const dur      = task.dur;

    /* Earliest viable start: after cursor + drive time, not before flex window open */
    let slot = snapUp15(Math.max(cursorEnd + driveH, winStart));

    /* Push past any overlapping locked/fixed blocks (iterate until stable) */
    let moved = true, guard = 0;
    while (moved && guard < 30) {
      moved = false; guard++;
      for (const occ of occupied) {
        if (slot < occ.e && slot + dur > occ.s) {
          const gap = driveHoursBetween(occ.loc, taskLoc);
          slot = snapUp15(occ.e + gap);
          moved = true;
        }
      }
    }

    /* Re-apply window lower bound after pushing */
    slot = Math.max(slot, winStart);

    /* Conflict: can't fit inside flex window */
    if (slot + dur > winEnd) {
      conflicts.push({ task, reason: "Couldn't optimize — flex window fully blocked" });
      schedule.push({ ...task, newStart: task.start, changed: false, isLocked: false, conflict: true });
      cursorEnd = Math.max(cursorEnd, task.start + task.dur);
      cursorLoc = taskLoc;
      continue;
    }

    /* Conflict: spills past end of working day */
    if (slot + dur > workEnd) {
      conflicts.push({ task, reason: 'Extends beyond working hours' });
      schedule.push({ ...task, newStart: task.start, changed: false, isLocked: false, conflict: true });
      cursorEnd = Math.max(cursorEnd, task.start + task.dur);
      cursorLoc = taskLoc;
      continue;
    }

    const changed = Math.abs(slot - task.start) >= 0.042; // ~2.5-min threshold
    schedule.push({ ...task, newStart: slot, changed, isLocked: false, conflict: false });

    /* Register as occupied so later tasks route around it */
    occupied.push({ s: slot, e: slot + dur, loc: taskLoc });
    occupied.sort((a, b) => a.s - b.s);

    cursorEnd = slot + dur;
    cursorLoc = taskLoc;
  }

  /* Merge locked + fixed + newly-scheduled tasks into a single sorted list */
  const lockedSched = [...locked, ...fixed].map(t => ({
    ...t, newStart: t.start, changed: false, isLocked: true, conflict: false,
  }));

  const allSchedule = [...lockedSched, ...schedule].sort((a, b) => a.newStart - b.newStart);

  /* Rule: same-location tasks at different times are treated as independent tasks —
     nearestNeighbour naturally places them adjacent (haversine ≈ 0), no special case needed. */

  const allConflicts = [...lockedConflicts, ...conflicts];
  const totalChanged = schedule.filter(s => s.changed).length;
  const status =
    allConflicts.length > 0 ? 'conflicts' :
    totalChanged > 0        ? 'optimized' :
                              'no_change';

  return { status, schedule: allSchedule, conflicts: allConflicts, totalChanged, routeNote };
}

/* ───────────────── UI Components ─────────────────────────────── */

function OptimizePanel({ tasks, date, onClose, onApply }) {
  const dateStr = fmtDate(date);
  const dayTasks = tasks.filter(t => t.date === dateStr);

  const resultsKey = JSON.stringify(dayTasks.map(t => [t.id, t.start, t.status]));
  const results = React.useMemo(() => {
    const activeTechIdSet = new Set(dayTasks.filter(t => t.tech).map(t => t.tech));
    const active = TECHS
      .filter(t => activeTechIdSet.has(t.id))
      .map(tech => {
        const techTasks = dayTasks.filter(t => t.tech === tech.id).sort((a, b) => a.start - b.start);
        return { tech, ...optimizeTechDay(techTasks, tech.id) };
      });
    /* Rule: techs with no tasks show as Available — depot position only */
    const available = TECHS
      .filter(t => !activeTechIdSet.has(t.id))
      .map(tech => ({ tech, status: 'available', schedule: [], conflicts: [], totalChanged: 0, routeNote: null }));
    const order = { conflicts: 0, optimized: 1, no_change: 2, no_reorderable: 3, available: 4 };
    return [...active, ...available].sort((a, b) => (order[a.status] ?? 5) - (order[b.status] ?? 5));
  }, [resultsKey]);

  const [expanded, setExpanded] = React.useState(() => {
    const init = {};
    results.forEach(r => { if (r.status === 'optimized' || r.status === 'conflicts') init[r.tech.id] = true; });
    return init;
  });

  const totalMoved     = results.reduce((s, r) => s + (r.totalChanged || 0), 0);
  const totalConflicts = results.reduce((s, r) => s + (r.conflicts?.length || 0), 0);
  const techsOptimized = results.filter(r => r.status === 'optimized').length;
  const availableCount = results.filter(r => r.status === 'available').length;

  const handleApply = () => {
    const updates = [];
    results.forEach(r =>
      r.schedule.forEach(s => { if (s.changed) updates.push({ id: s.id, newStart: s.newStart, oldStart: s.start }); })
    );
    onApply(updates);
    onClose();
  };

  return (
    <div style={{
      width: 400, flexShrink: 0,
      borderLeft: '1px solid var(--color-border)',
      background: '#fff',
      display: 'flex', flexDirection: 'column',
      animation: 'sheet-in 0.2s ease',
    }}>
      {/* Header */}
      <div style={{ padding: '16px 20px 14px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'flex-start', gap: 12 }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--color-fg)', letterSpacing: '-0.01em', display: 'flex', alignItems: 'center', gap: 8 }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--color-brand-600)' }}>
              <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/><path d="M19 3v4M21 5h-4"/>
            </svg>
            Auto-Sequence
          </div>
          <div style={{ fontSize: 11, color: 'var(--color-fg-subtle)', marginTop: 3 }}>
            Optimizing routes for {ord(date.getDate())} {MONTH_SHORT[date.getMonth()]} {date.getFullYear()}
          </div>
        </div>
        <button onClick={onClose} style={{ width: 28, height: 28, border: '1px solid var(--color-border)', borderRadius: 6, background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-fg-muted)' }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
        </button>
      </div>

      {/* Summary bar */}
      <div style={{ padding: '10px 20px', background: 'var(--color-bg-subtle)', borderBottom: '1px solid var(--color-border)', display: 'flex', gap: 18, flexWrap: 'wrap', alignItems: 'center' }}>
        <OptStat n={techsOptimized} label="techs optimized" color="#15803D" />
        <OptStat n={totalMoved} label="tasks moved" color="#0369A1" />
        {totalConflicts > 0 && <OptStat n={totalConflicts} label={totalConflicts === 1 ? 'conflict' : 'conflicts'} color="#B91C1C" />}
        {availableCount > 0 && <OptStat n={availableCount} label="available" color="#7C3AED" />}
      </div>

      {/* Tech result list */}
      <div style={{ flex: 1, overflowY: 'auto' }}>
        {results.map(result => (
          <TechOptRow
            key={result.tech.id}
            result={result}
            expanded={!!expanded[result.tech.id]}
            onToggle={() => setExpanded(prev => ({ ...prev, [result.tech.id]: !prev[result.tech.id] }))}
          />
        ))}
      </div>

      {/* Footer */}
      <div style={{ padding: '12px 20px', borderTop: '1px solid var(--color-border)', display: 'flex', gap: 8, justifyContent: 'flex-end', alignItems: 'center' }}>
        {totalConflicts > 0 && (
          <span style={{ flex: 1, fontSize: 11, color: '#B45309', display: 'flex', alignItems: 'center', gap: 4 }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round">
              <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
              <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
            </svg>
            {totalConflicts} unresolvable conflict{totalConflicts !== 1 ? 's' : ''} kept in place
          </span>
        )}
        <button onClick={onClose} className="btn-text">Cancel</button>
        <button
          onClick={handleApply}
          disabled={totalMoved === 0}
          style={{
            height: 36, padding: '0 16px', fontSize: 13, fontWeight: 500,
            background: totalMoved > 0 ? 'var(--color-brand-600)' : 'var(--color-bg-subtle)',
            color: totalMoved > 0 ? '#fff' : 'var(--color-fg-subtle)',
            border: 'none', borderRadius: 'var(--radius-md)',
            cursor: totalMoved > 0 ? 'pointer' : 'not-allowed',
            fontFamily: 'var(--font-sans)',
            display: 'inline-flex', alignItems: 'center', gap: 6,
            transition: 'background var(--dur-fast)',
          }}
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
          Apply{totalMoved > 0 ? ` (${totalMoved})` : ''}
        </button>
      </div>
    </div>
  );
}

function OptStat({ n, label, color }) {
  return (
    <span style={{ fontSize: 12, color: 'var(--color-fg-muted)', whiteSpace: 'nowrap' }}>
      <span style={{ fontWeight: 700, color }}>{n}</span>
      <span style={{ marginLeft: 4 }}>{label}</span>
    </span>
  );
}

const OPT_STATUS = {
  optimized:      { label: r => `Optimized · ${r.totalChanged} moved`,                       badgeColor: '#15803D', badgeBg: '#DCFCE7' },
  conflicts:      { label: r => `${r.conflicts.length} conflict${r.conflicts.length !== 1 ? 's' : ''}${r.totalChanged ? ` · ${r.totalChanged} moved` : ''}`, badgeColor: '#B45309', badgeBg: '#FEF3C7' },
  no_change:      { label: () => 'Already optimal',                                           badgeColor: '#52525B', badgeBg: '#F4F4F5' },
  no_reorderable: { label: r => r.conflicts?.length ? `No reorderable · ${r.conflicts.length} flag${r.conflicts.length !== 1 ? 's' : ''}` : 'No reorderable tasks', badgeColor: '#0369A1', badgeBg: '#E0F2FE' },
  available:      { label: () => 'Available',                                                  badgeColor: '#7C3AED', badgeBg: '#F5F3FF' },
};

function TechOptRow({ result, expanded, onToggle }) {
  const { tech, status, schedule, conflicts, routeNote } = result;
  const cfg = OPT_STATUS[status] || OPT_STATUS.no_change;
  const isAvailable = status === 'available';
  const hasDetail = schedule.length > 0 || conflicts.length > 0 || !!routeNote;

  return (
    <div style={{ borderBottom: '1px solid var(--color-border)' }}>
      <div
        onClick={hasDetail ? onToggle : undefined}
        style={{ padding: '9px 20px', display: 'flex', alignItems: 'center', gap: 10, cursor: hasDetail ? 'pointer' : 'default', userSelect: 'none', background: expanded ? 'var(--color-bg-subtle)' : '#fff', transition: 'background var(--dur-fast)', opacity: isAvailable ? 0.65 : 1 }}
      >
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
          style={{ transform: expanded ? 'rotate(90deg)' : 'none', transition: 'transform 0.15s', color: 'var(--color-fg-subtle)', flexShrink: 0, opacity: hasDetail ? 1 : 0 }}>
          <polyline points="9 18 15 12 9 6"/>
        </svg>
        <TechAvatar tech={tech} size={22} />
        <div style={{ flex: 1, minWidth: 0, fontSize: 13, fontWeight: 500, color: 'var(--color-fg)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {tech.name}
          {isAvailable && <span style={{ fontSize: 10, color: 'var(--color-fg-subtle)', fontWeight: 400, marginLeft: 6 }}>· at depot</span>}
        </div>
        <span style={{ fontSize: 11, fontWeight: 500, padding: '2px 8px', borderRadius: 20, background: cfg.badgeBg, color: cfg.badgeColor, whiteSpace: 'nowrap', flexShrink: 0 }}>
          {cfg.label(result)}
        </span>
      </div>
      {expanded && hasDetail && (
        <div style={{ background: '#FAFAFA', borderTop: '1px solid var(--color-border)' }}>
          {/* Route note — shown for single-task days */}
          {routeNote && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '6px 20px 6px 44px', borderBottom: '1px solid var(--color-border)', fontSize: 11, color: 'var(--color-fg-subtle)' }}>
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
              </svg>
              <span style={{ fontFamily: 'ui-monospace, monospace', fontSize: 10, letterSpacing: '-0.01em' }}>{routeNote}</span>
            </div>
          )}
          {schedule.map(s => <OptTaskRow key={s.id} item={s} />)}
          {conflicts.map((c, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, padding: '7px 20px 7px 44px', background: '#FFFBEB', borderTop: '1px solid #FDE68A', fontSize: 11 }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#B45309" strokeWidth="2.3" strokeLinecap="round" style={{ flexShrink: 0, marginTop: 1 }}>
                <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
                <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
              </svg>
              <span style={{ color: '#92400E' }}>
                <strong style={{ color: '#B45309' }}>{c.task.title || c.task.id}</strong>
                <span style={{ color: 'var(--color-fg-subtle)', margin: '0 4px' }}>·</span>
                {c.reason}
              </span>
            </div>
          ))}
          {schedule.length === 0 && conflicts.length === 0 && !routeNote && (
            <div style={{ padding: '8px 20px 8px 44px', fontSize: 11, color: 'var(--color-fg-subtle)' }}>No tasks on this day.</div>
          )}
        </div>
      )}
    </div>
  );
}

function OptTaskRow({ item }) {
  const { isLocked, changed, conflict, newStart, start, id, title, status } = item;
  const s = STATUS[status] || STATUS['upcoming'];
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 20px 6px 44px', borderBottom: '1px solid var(--color-border)', opacity: isLocked ? 0.5 : 1 }}>
      <div style={{ width: 14, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {isLocked ? (
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="var(--color-fg-subtle)" strokeWidth="2.3" strokeLinecap="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
        ) : conflict ? (
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#B45309" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="9" x2="12" y2="13"/><circle cx="12" cy="17" r="0.5" fill="#B45309"/><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/></svg>
        ) : changed ? (
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#15803D" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
        ) : (
          <div style={{ width: 5, height: 5, borderRadius: '50%', background: 'var(--color-border)' }} />
        )}
      </div>
      <div style={{ width: 7, height: 7, borderRadius: '50%', background: s.acc, flexShrink: 0 }} />
      <span style={{ fontSize: 10, fontWeight: 600, color: 'var(--color-fg-subtle)', minWidth: 68, flexShrink: 0 }}>{id}</span>
      <span style={{ flex: 1, fontSize: 11, color: 'var(--color-fg)', minWidth: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{title}</span>
      <div style={{ flexShrink: 0, fontSize: 11, textAlign: 'right' }}>
        {changed ? (
          <>
            <span style={{ color: 'var(--color-fg-subtle)', textDecoration: 'line-through', marginRight: 4 }}>{fmtTime(start)}</span>
            <span style={{ color: '#15803D', fontWeight: 600 }}>{fmtTime(newStart)}</span>
          </>
        ) : (
          <span style={{ color: 'var(--color-fg-subtle)' }}>{fmtTime(newStart)}</span>
        )}
      </div>
    </div>
  );
}

Object.assign(window, { OptimizePanel, optimizeTechDay });
