/* ── Scheduler Views: Day / Week / Month ───────────────────────── */

/* Group header — dot + label + count + right chevron. Spans all columns. */
function GroupHeader({ label, count, subtitle, open, onToggle, accent }) {
  return (
    <div
      onClick={onToggle}
      style={{
        gridColumn: '1 / -1',
        padding: '8px 12px 8px 14px',
        background: 'var(--color-bg-subtle)',
        borderBottom: '1px solid var(--color-border)',
        display: 'flex', alignItems: 'center', gap: 7,
        cursor: 'pointer',
        userSelect: 'none',
        position: 'sticky', left: 0,
      }}
    >
      {accent && (
        <span style={{
          width: 7, height: 7, borderRadius: '50%',
          background: accent, flexShrink: 0,
        }}/>
      )}
      <span style={{
        fontSize: 11, fontWeight: 600,
        color: 'var(--color-fg-muted)',
        textTransform: 'uppercase', letterSpacing: '0.06em',
        flex: 1,
      }}>{label}</span>
      <span style={{
        fontSize: 11, fontWeight: 500,
        color: 'var(--color-fg-subtle)',
      }}>· {count}</span>
      {subtitle && (
        <span style={{ fontSize: 11, color: 'var(--color-fg-subtle)' }}>{subtitle}</span>
      )}
      <svg
        width="12" height="12" viewBox="0 0 24 24"
        fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
        style={{
          color: 'var(--color-fg-subtle)',
          transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
          transition: 'transform var(--dur-fast) var(--ease-out)',
          flexShrink: 0,
        }}
      >
        <polyline points="6 9 12 15 18 9"/>
      </svg>
    </div>
  );
}

/* Home/Office toggle for each tech row */
function AddressToggle({ mode, onChange }) {
  return (
    <div className="addr-seg" onClick={(e) => e.stopPropagation()} title={mode === 'home' ? 'Showing home address' : 'Showing office address'}>
      <button
        className={'addr-seg-btn' + (mode === 'office' ? ' active' : '')}
        onClick={() => onChange('office')}
        aria-label="Office address"
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="4" y="2" width="16" height="20" rx="1.5"/>
          <path d="M9 22v-4h6v4"/>
          <path d="M8 6h.01M12 6h.01M16 6h.01M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01"/>
        </svg>
      </button>
      <button
        className={'addr-seg-btn' + (mode === 'home' ? ' active' : '')}
        onClick={() => onChange('home')}
        aria-label="Home address"
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="m3 11 9-8 9 8"/>
          <path d="M5 10v10h14V10"/>
        </svg>
      </button>
    </div>
  );
}

/* Tech row label (shared between Day and Week).
   showControls=true  → Day view: two-row layout with addr-toggle + Mark Out/In button
   showControls=false → Week view: avatar + name + role only */
function TechRowLabel({ tech, totalHours, showControls = true, onMarkOut, isOut = false }) {
  return (
    <div
      className="tech-row-label"
      style={{
        padding: '8px 12px 8px 14px',
        display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 5,
        borderRight: '1px solid var(--color-border)',
        background: isOut ? '#FFF5F5' : '#fff',
        transition: 'background var(--dur-fast)',
      }}
    >
      {/* ── Avatar centered across all content rows ── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
        <TechAvatar tech={tech} size={32} />
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 0 }}>
          {/* Name + overflow */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0, marginBottom: 2 }}>
            <div style={{
              flex: 1, minWidth: 0,
              fontSize: 13, fontWeight: 600,
              color: isOut ? '#B91C1C' : 'var(--color-fg)',
              whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
              letterSpacing: '-0.01em', lineHeight: '18px',
            }}>
              {tech.name}{isOut && <span style={{ fontSize: 10, fontWeight: 600, marginLeft: 6, color: '#B91C1C', background: '#FECACA', padding: '1px 5px', borderRadius: 3 }}>OUT</span>}
            </div>
            {showControls && <TechOverflowMenu onMarkOut={onMarkOut} isOut={isOut} />}
          </div>
          {/* Subtitle */}
          <div style={{ fontSize: 11, color: 'var(--color-fg-subtle)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', lineHeight: '15px', marginBottom: 4 }}>
            <span>{tech.role}</span>
          </div>
          {/* Skills */}
          {showControls && (
            <div style={{ display: 'flex', gap: 4, minWidth: 0, overflow: 'hidden' }}>
              {(tech.skills || []).slice(0, 3).map(skill => (
                <span key={skill} style={{
                  fontSize: 10, fontWeight: 500,
                  color: 'var(--color-fg-muted)',
                  background: 'var(--color-bg-subtle)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 4, padding: '2px 7px',
                  whiteSpace: 'nowrap', flexShrink: 0,
                }}>{skill}</span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ··· overflow menu for tech row — houses Mark Out / Mark In */
function TechOverflowMenu({ onMarkOut, isOut }) {
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef(null);

  React.useEffect(() => {
    if (!open) return;
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  return (
    <div ref={ref} style={{ position: 'relative', flexShrink: 0 }}>
      <button
        onClick={(e) => { e.stopPropagation(); setOpen(o => !o); }}
        style={{
          width: 26, height: 26,
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          background: open ? 'var(--color-bg-subtle)' : '#fff',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-sm)',
          cursor: 'pointer',
          color: 'var(--color-fg-muted)',
          transition: 'background var(--dur-fast)',
        }}
        onMouseEnter={(e) => e.currentTarget.style.background = 'var(--color-bg-subtle)'}
        onMouseLeave={(e) => e.currentTarget.style.background = open ? 'var(--color-bg-subtle)' : '#fff'}
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
          <circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/>
        </svg>
      </button>

      {open && (
        <div style={{
          position: 'absolute', top: 'calc(100% + 4px)', right: 0, zIndex: 50,
          background: '#fff',
          border: '1px solid var(--color-border)',
          borderRadius: 8,
          boxShadow: '0 6px 20px rgba(0,0,0,0.11)',
          minWidth: 148, overflow: 'hidden',
        }}>
          <button
            onClick={(e) => { e.stopPropagation(); setOpen(false); onMarkOut && onMarkOut(); }}
            onMouseEnter={(e) => e.currentTarget.style.background = isOut ? '#FEF2F2' : 'var(--color-bg-subtle)'}
            onMouseLeave={(e) => e.currentTarget.style.background = '#fff'}
            style={{
              display: 'flex', alignItems: 'center', gap: 8,
              width: '100%', padding: '9px 12px',
              background: '#fff', border: 'none', cursor: 'pointer',
              fontFamily: 'var(--font-sans)', textAlign: 'left',
              fontSize: 12, fontWeight: 500,
              color: isOut ? '#B91C1C' : 'var(--color-fg)',
              transition: 'background var(--dur-fast)',
            }}
          >
            {isOut ? (
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                <circle cx="9" cy="7" r="4"/>
                <line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/>
              </svg>
            ) : (
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                <circle cx="9" cy="7" r="4"/>
                <line x1="23" y1="11" x2="17" y2="11"/>
              </svg>
            )}
            {isOut ? 'Mark In' : 'Mark Out'}
          </button>
        </div>
      )}
    </div>
  );
}

/* TriageHeader — replaces the plain GroupHeader for the top row.
   Shows a dropdown to switch between Unassigned / Missed / Unscheduled,
   with a live count badge for each mode. */
function TriageHeader({ mode, setMode, counts, open, onToggle }) {
  const [dropOpen, setDropOpen] = React.useState(false);
  const triggerRef = React.useRef(null);

  const MODES = [
    { id: 'unassigned',  label: 'Unassigned',  color: '#A78BFA' },
    { id: 'missed',      label: 'Missed',       color: '#B91C1C' },
    { id: 'unscheduled', label: 'Unscheduled',  color: '#0369A1' },
  ];
  const cur = MODES.find(m => m.id === mode);

  React.useEffect(() => {
    if (!dropOpen) return;
    const handler = (e) => {
      if (triggerRef.current && !triggerRef.current.contains(e.target)) setDropOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [dropOpen]);

  return (
    <div style={{
      gridColumn: '1 / -1',
      padding: '10px 16px 10px 12px',
      background: 'var(--color-bg-subtle)',
      borderBottom: '1px solid var(--color-border)',
      display: 'flex', alignItems: 'center', gap: 8,
      position: 'sticky', left: 0,
      userSelect: 'none',
    }}>
      {/* Collapse caret */}
      <svg
        width="12" height="12" viewBox="0 0 24 24"
        fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
        onClick={onToggle}
        style={{
          color: 'var(--color-fg-subtle)',
          transform: open ? 'rotate(90deg)' : 'rotate(0deg)',
          transition: 'transform var(--dur-fast) var(--ease-out)',
          cursor: 'pointer', flexShrink: 0,
        }}
      >
        <polyline points="9 18 15 12 9 6"/>
      </svg>

      {/* Mode dropdown trigger */}
      <div ref={triggerRef} style={{ position: 'relative' }}>
        <button
          onClick={(e) => { e.stopPropagation(); setDropOpen(d => !d); }}
          onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--color-fg-subtle)'}
          onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--color-border)'}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            background: 'none',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-sm)',
            padding: '3px 8px 3px 6px',
            cursor: 'pointer',
            fontFamily: 'var(--font-sans)',
            transition: 'border-color var(--dur-fast)',
          }}
        >
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: cur.color, flexShrink: 0 }} />
          <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-fg-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            {cur.label}
          </span>
          <span style={{ fontSize: 11, fontWeight: 500, color: 'var(--color-fg-subtle)' }}>
            · {counts[mode] ?? 0}
          </span>
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
            style={{ color: 'var(--color-fg-subtle)', marginLeft: 1, transform: dropOpen ? 'rotate(180deg)' : 'none', transition: 'transform var(--dur-fast)' }}>
            <polyline points="6 9 12 15 18 9"/>
          </svg>
        </button>

        {dropOpen && (
          <div style={{
            position: 'absolute', top: 'calc(100% + 6px)', left: 0, zIndex: 100,
            background: '#fff',
            border: '1px solid var(--color-border)',
            borderRadius: 8,
            boxShadow: '0 8px 24px rgba(0,0,0,0.13)',
            minWidth: 192, overflow: 'hidden',
          }}>
            {MODES.map(m => (
              <button
                key={m.id}
                onClick={(e) => { e.stopPropagation(); setMode(m.id); setDropOpen(false); }}
                onMouseEnter={(e) => { if (mode !== m.id) e.currentTarget.style.background = 'var(--color-bg-subtle)'; }}
                onMouseLeave={(e) => { if (mode !== m.id) e.currentTarget.style.background = 'transparent'; }}
                style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  width: '100%', padding: '9px 12px',
                  background: mode === m.id ? 'var(--color-bg-subtle)' : 'transparent',
                  border: 'none', cursor: 'pointer',
                  fontFamily: 'var(--font-sans)', textAlign: 'left',
                  transition: 'background var(--dur-fast)',
                }}
              >
                <span style={{ width: 7, height: 7, borderRadius: '50%', background: m.color, flexShrink: 0 }} />
                <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--color-fg)', flex: 1 }}>{m.label}</span>
                <span style={{
                  fontSize: 11, fontWeight: 600,
                  color: counts[m.id] ? '#fff' : 'var(--color-fg-subtle)',
                  background: counts[m.id] ? m.color : 'var(--color-bg-subtle)',
                  padding: '1px 7px', borderRadius: 999, minWidth: 20, textAlign: 'center',
                }}>
                  {counts[m.id] ?? 0}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Right-side hint */}
      <span style={{ fontSize: 11, color: 'var(--color-fg-subtle)', marginLeft: 'auto' }}>
        {mode === 'unassigned'  && 'drop here to unassign'}
        {mode === 'missed'      && 'tasks that need rescheduling'}
        {mode === 'unscheduled' && 'tasks needing confirmation'}
      </span>
    </div>
  );
}

/* FieldStaffHeader — dropdown pill for Technicians / Sub-contractors section.
   Mirrors TriageHeader: left collapse caret + pill dropdown + mode rows with
   coloured count badges. */
function FieldStaffHeader({ techs, subs, mode, setMode, open, onToggle }) {
  const [dropOpen, setDropOpen] = React.useState(false);
  const triggerRef = React.useRef(null);

  const MODES = [
    { id: 'techs', label: 'Technicians',     color: '#34D399' },
    { id: 'subs',  label: 'Sub-contractors', color: '#FB923C' },
  ];
  const counts = { techs: techs.length, subs: subs.length };
  const cur = MODES.find(m => m.id === mode);

  React.useEffect(() => {
    if (!dropOpen) return;
    const handler = (e) => {
      if (triggerRef.current && !triggerRef.current.contains(e.target)) setDropOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [dropOpen]);

  return (
    <div style={{
      padding: '10px 16px 10px 12px',
      background: 'var(--color-bg-subtle)',
      borderBottom: '1px solid var(--color-border)',
      display: 'flex', alignItems: 'center', gap: 8,
      position: 'sticky', left: 0,
      userSelect: 'none',
    }}>
      {/* Collapse caret */}
      <svg
        width="12" height="12" viewBox="0 0 24 24"
        fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
        onClick={onToggle}
        style={{
          color: 'var(--color-fg-subtle)',
          transform: open ? 'rotate(90deg)' : 'rotate(0deg)',
          transition: 'transform var(--dur-fast) var(--ease-out)',
          cursor: 'pointer', flexShrink: 0,
        }}
      >
        <polyline points="9 18 15 12 9 6"/>
      </svg>

      {/* Mode dropdown trigger */}
      <div ref={triggerRef} style={{ position: 'relative' }}>
        <button
          onClick={(e) => { e.stopPropagation(); setDropOpen(d => !d); }}
          onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--color-fg-subtle)'}
          onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--color-border)'}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            background: 'none',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-sm)',
            padding: '3px 8px 3px 6px',
            cursor: 'pointer',
            fontFamily: 'var(--font-sans)',
            transition: 'border-color var(--dur-fast)',
          }}
        >
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: cur.color, flexShrink: 0 }} />
          <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-fg-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            {cur.label}
          </span>
          <span style={{ fontSize: 11, fontWeight: 500, color: 'var(--color-fg-subtle)' }}>
            · {counts[mode] ?? 0}
          </span>
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
            style={{ color: 'var(--color-fg-subtle)', marginLeft: 1, transform: dropOpen ? 'rotate(180deg)' : 'none', transition: 'transform var(--dur-fast)' }}>
            <polyline points="6 9 12 15 18 9"/>
          </svg>
        </button>

        {dropOpen && (
          <div style={{
            position: 'absolute', top: 'calc(100% + 6px)', left: 0, zIndex: 100,
            background: '#fff',
            border: '1px solid var(--color-border)',
            borderRadius: 8,
            boxShadow: '0 8px 24px rgba(0,0,0,0.13)',
            minWidth: 192, overflow: 'hidden',
          }}>
            {MODES.map(m => (
              <button
                key={m.id}
                onClick={(e) => { e.stopPropagation(); setMode(m.id); setDropOpen(false); }}
                onMouseEnter={(e) => { if (mode !== m.id) e.currentTarget.style.background = 'var(--color-bg-subtle)'; }}
                onMouseLeave={(e) => { if (mode !== m.id) e.currentTarget.style.background = 'transparent'; }}
                style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  width: '100%', padding: '9px 12px',
                  background: mode === m.id ? 'var(--color-bg-subtle)' : 'transparent',
                  border: 'none', cursor: 'pointer',
                  fontFamily: 'var(--font-sans)', textAlign: 'left',
                  transition: 'background var(--dur-fast)',
                }}
              >
                <span style={{ width: 7, height: 7, borderRadius: '50%', background: m.color, flexShrink: 0 }} />
                <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--color-fg)', flex: 1 }}>{m.label}</span>
                <span style={{
                  fontSize: 11, fontWeight: 600,
                  color: counts[m.id] ? '#fff' : 'var(--color-fg-subtle)',
                  background: counts[m.id] ? m.color : 'var(--color-bg-subtle)',
                  padding: '1px 7px', borderRadius: 999, minWidth: 20, textAlign: 'center',
                }}>
                  {counts[m.id] ?? 0}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* DayGrid — the hour-grid cell with drag/resize/click-to-create support.
   Wraps the row's right column. Drop target for tasks dragged from other rows. */
function DayGrid({ date, tech, rowTasks, firstH, hourCount, pxPerHour, gridWidth, rowHeight, isToday, nowLeft, nowInRange, onCardClick, updateTask, onCreateAt, dragging, setDragging, onFlexConflict }) {
  const ref = React.useRef(null);
  const assigneeId = tech ? tech.id : null;
  const dateStr = fmtDate(date);
  const [hover, setHover] = React.useState(null);       // { x: px, h: hour }
  const [hoveredTaskId, setHoveredTaskId] = React.useState(null);

  // Is this row the drop target?
  const isDropTarget = dragging && dragging.hoverRowId === (assigneeId ?? '__un__');

  const onGridClick = (e) => {
    // Ignore clicks on a task card (handled by card's own click)
    if (e.target.closest('.task-card')) return;
    // Ignore synthetic click fired at end of a pointer drag
    if (window.__suppressGridClick) return;
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const h = firstH + (x / gridWidth) * hourCount;
    onCreateAt({ tech: assigneeId, date: dateStr, start: Math.floor(h) });
  };

  const onGridMove = (e) => {
    // Synchronous guard — check the window-level flag first so resize/drag
    // suppresses the hover preview on the very first pointermove after pointerdown.
    if (window.__schedDragging || dragging) { setHover(null); return; }
    if (e.target.closest('.task-card')) { setHover(null); return; }
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const h = firstH + (x / gridWidth) * hourCount;
    const sh = Math.floor(h); // snap to whole-hour boundary for slot preview
    const px = ((sh - firstH) / hourCount) * gridWidth;
    setHover({ x: px, h: sh });
  };

  return (
    <div
      ref={ref}
      onClick={onGridClick}
      onMouseMove={onGridMove}
      onMouseLeave={() => { setHover(null); setHoveredTaskId(null); }}
      data-row-id={assigneeId ?? '__un__'}
      style={{
        position: 'relative',
        height: rowHeight,
        backgroundImage: `repeating-linear-gradient(to right, var(--color-border) 0 1px, transparent 1px ${pxPerHour}px)`,
        backgroundPosition: '-1px 0',
        background: isDropTarget ? 'var(--color-brand-50, #ecfeff)' : undefined,
        cursor: 'pointer',
        transition: 'background var(--dur-fast) var(--ease-out)',
      }}
    >
      {/* now-line rendered once for the whole column — see DayView */}

      {/* Flex window band — green hatching shown on task hover */}
      {(() => {
        const ht = !dragging && hoveredTaskId ? rowTasks.find(t => t.id === hoveredTaskId) : null;
        if (!ht || ht.flexEnd == null) return null;
        const fl = Math.max(0, ((ht.flexStart - firstH) / hourCount) * gridWidth);
        const fr = Math.min(gridWidth, ((ht.flexEnd - firstH) / hourCount) * gridWidth);
        return (
          <div style={{
            position: 'absolute', top: 0, bottom: 0,
            left: fl, width: fr - fl,
            background: 'repeating-linear-gradient(45deg,rgba(34,197,94,0.14) 0px,rgba(34,197,94,0.14) 3px,transparent 3px,transparent 9px)',
            border: '1px dashed rgba(34,197,94,0.52)',
            borderRadius: 4, pointerEvents: 'none', zIndex: 1,
          }} />
        );
      })()}

      {/* Empty-slot hover preview (hidden while a task is hovered) */}
      {hover && !dragging && !hoveredTaskId && (
        <div style={{
          position: 'absolute', left: hover.x, top: 6, bottom: 6,
          width: pxPerHour - 4,
          background: 'rgba(14,116,144,0.06)',
          border: '1px dashed rgba(14,116,144,0.45)',
          borderRadius: 6,
          pointerEvents: 'none',
          display: 'flex', alignItems: 'center', gap: 6,
          padding: '0 8px',
          color: 'var(--color-brand-700, #0e7490)',
          fontSize: 11, fontWeight: 600, letterSpacing: '-0.01em',
          whiteSpace: 'nowrap',
        }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          <span>New task · {fmtHM(hover.h)}</span>
        </div>
      )}

      {rowTasks.map(task => {
        const taskLeft = ((task.start - firstH) / hourCount) * gridWidth;
        const taskWidth = (task.dur / hourCount) * gridWidth - 3;
        const isDragging = dragging && dragging.id === task.id;
        const isHovered = hoveredTaskId === task.id;
        // Dim sibling tasks while a different task in this row is hovered
        const dimmed = !isDragging && hoveredTaskId && !isHovered;

        // Drive-time hatch strip — shown just before the task card
        const drive = driveFor(task);
        const driveW = (drive.min / 60 / hourCount) * gridWidth;
        const hatchLeft = Math.max(0, taskLeft - driveW);
        const hatchWidth = taskLeft - hatchLeft;

        return (
          <React.Fragment key={task.id}>
            {/* Blue hatching = drive time to this task */}
            {hatchWidth > 8 && (
              <div style={{
                position: 'absolute', top: 12, bottom: 12,
                left: hatchLeft, width: hatchWidth,
                background: 'repeating-linear-gradient(45deg,rgba(59,130,246,0.13) 0px,rgba(59,130,246,0.13) 3px,transparent 3px,transparent 9px)',
                border: '1px dashed rgba(59,130,246,0.38)',
                borderRadius: 4,
                pointerEvents: 'none',
                zIndex: 0,
                opacity: dimmed ? 0.35 : 1,
                transition: 'opacity var(--dur-fast)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                overflow: 'hidden',
              }}>
                {hatchWidth > 40 && (
                  <span style={{
                    display: 'inline-flex', alignItems: 'center', gap: 3,
                    fontSize: 9, fontWeight: 600,
                    color: 'rgba(59,130,246,0.85)',
                    whiteSpace: 'nowrap',
                    letterSpacing: '-0.01em',
                    lineHeight: 1,
                  }}>
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="1" y="3" width="15" height="13" rx="1"/>
                      <path d="M16 8h4l3 5v4h-7V8z"/>
                      <circle cx="5.5" cy="18.5" r="2.5"/>
                      <circle cx="18.5" cy="18.5" r="2.5"/>
                    </svg>
                    {hatchWidth > 56 ? `${drive.min} mins` : drive.min}
                  </span>
                )}
              </div>
            )}
            {/* Task card */}
            <div
              style={{
                position: 'absolute', top: 6, bottom: 6,
                left: taskLeft, width: taskWidth,
                opacity: isDragging ? 0.35 : dimmed ? 0.38 : 1,
                transition: isDragging ? 'none' : 'opacity var(--dur-fast)',
                zIndex: isHovered ? 4 : 1,
              }}
              onMouseEnter={() => { setHoveredTaskId(task.id); setHover(null); }}
              onMouseLeave={() => setHoveredTaskId(null)}
            >
              <DraggableTask
                task={task}
                firstH={firstH} hourCount={hourCount} gridWidth={gridWidth}
                onClick={onCardClick}
                updateTask={updateTask}
                dragging={dragging}
                setDragging={setDragging}
                onFlexConflict={onFlexConflict}
              />
            </div>
          </React.Fragment>
        );
      })}

      {/* Active resize overlay — pill grip + dashed directional arrow on the edge being dragged.
          Rendered above the (dimmed) task so the affordance stays fully visible. */}
      {dragging && (dragging.mode === 'resize-left' || dragging.mode === 'resize-right') &&
        rowTasks.some(t => t.id === dragging.id) && (
        <ResizeGripOverlay
          left={((dragging.start - firstH) / hourCount) * gridWidth}
          width={(dragging.dur / hourCount) * gridWidth - 3}
          edge={dragging.mode === 'resize-left' ? 'left' : 'right'}
        />
      )}
    </div>
  );
}

/* Vertical pill w/ grip dots + dashed directional arrow.
   Positioned over the edge of the live-resized card. */
function ResizeGripOverlay({ left, width, edge }) {
  const edgeX = edge === 'left' ? left : left + width;
  return (
    <div style={{
      position: 'absolute', top: 6, bottom: 6,
      left: edgeX, width: 0,
      pointerEvents: 'none', zIndex: 5,
    }}>
      {/* Pill grip */}
      <div style={{
        position: 'absolute',
        top: '50%',
        left: edge === 'left' ? -11 : -11,
        transform: 'translateY(-50%)',
        width: 22, height: 42,
        background: 'var(--color-brand-700, #0e7490)',
        borderRadius: 999,
        boxShadow: '0 4px 12px rgba(14,116,144,0.35), 0 0 0 2px #fff',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        gap: 3,
      }}>
        {[0,1,2].map(i => (
          <span key={i} style={{
            width: 3, height: 3, borderRadius: '50%',
            background: 'rgba(255,255,255,0.9)',
          }} />
        ))}
      </div>

      {/* Dashed directional arrow — points outward from the edge being resized */}
      <div style={{
        position: 'absolute',
        top: '50%',
        left: edge === 'left' ? -64 : 14,
        transform: 'translateY(-50%)',
        width: 50, height: 14,
        display: 'flex', alignItems: 'center',
      }}>
        <svg width="50" height="14" viewBox="0 0 50 14" fill="none" style={{
          transform: edge === 'left' ? 'scaleX(-1)' : 'none',
        }}>
          <line x1="0" y1="7" x2="40" y2="7"
            stroke="#dc2626" strokeWidth="1.5"
            strokeDasharray="4 3" strokeLinecap="round" />
          <path d="M 40 2 L 48 7 L 40 12" stroke="#dc2626" strokeWidth="1.5"
            strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </svg>
      </div>
    </div>
  );
}

/* Wraps a TaskCard with pointer-events for drag (move) + two edge handles (resize) */
function DraggableTask({ task, firstH, hourCount, gridWidth, onClick, updateTask, dragging, setDragging, onFlexConflict, slotWidth: slotWidthOverride, showTech, hideTime }) {
  const pxPerHour = gridWidth / hourCount;

  const startDrag = (e, mode) => {
    e.stopPropagation();
    e.preventDefault();
    // Synchronous flag so the row's onMouseMove hover-preview is suppressed
    // on the very first pointermove — before React re-renders with the new
    // `dragging` prop. Cleared on pointerup below.
    window.__schedDragging = true;
    const startX = e.clientX;
    const origStart = task.start;
    const origDur = task.dur;
    let livePos = { x: e.clientX, y: e.clientY };
    let liveTask = { ...task };
    let didMove = false;

    setDragging({ id: task.id, mode, start: origStart, dur: origDur, pos: livePos, techId: task.tech, hoverRowId: task.tech ?? '__un__' });

    const onMove = (ev) => {
      if (Math.abs(ev.clientX - startX) > 2) didMove = true;
      livePos = { x: ev.clientX, y: ev.clientY };
      const dxH = (ev.clientX - startX) / pxPerHour;
      let newStart = origStart, newDur = origDur;
      if (mode === 'move') {
        newStart = snapHour(origStart + dxH);
        newStart = clampStart(newStart, origDur);
      } else if (mode === 'resize-left') {
        const maxDelta = origDur - MIN_DUR;
        const delta = Math.min(Math.max(dxH, -(origStart - FIRST_HOUR)), maxDelta);
        newStart = snapHour(origStart + delta);
        newDur = Math.max(MIN_DUR, origStart + origDur - newStart);
      } else if (mode === 'resize-right') {
        newDur = Math.max(MIN_DUR, Math.min(FIRST_HOUR + HOUR_COUNT - origStart, origDur + dxH));
        newDur = Math.round(newDur * 60 / SNAP_MIN) * SNAP_MIN / 60;
      }
      liveTask = { ...task, start: newStart, dur: newDur };

      // Detect target row for move mode
      let hoverRowId = task.tech ?? '__un__';
      if (mode === 'move') {
        const el = document.elementFromPoint(ev.clientX, ev.clientY);
        const row = el && el.closest('[data-row-id]');
        if (row) hoverRowId = row.getAttribute('data-row-id');
      }
      setDragging({ id: task.id, mode, start: newStart, dur: newDur, pos: livePos, techId: task.tech, hoverRowId });
    };

    // Track latest hover row in a ref so final read in onUp is deterministic
    let finalHover = task.tech ?? '__un__';
    const trackHover = (ev) => {
      if (mode !== 'move') return;
      const el = document.elementFromPoint(ev.clientX, ev.clientY);
      const row = el && el.closest('[data-row-id]');
      if (row) finalHover = row.getAttribute('data-row-id');
    };
    window.addEventListener('pointermove', trackHover);

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointermove', trackHover);
      window.removeEventListener('pointerup', onUp);
      window.__schedDragging = false;
      setDragging(null);
      // Suppress the synthetic click that follows a pointer drag
      if (didMove) {
        window.__suppressGridClick = true;
        setTimeout(() => { window.__suppressGridClick = false; }, 50);
      }
      const moved = liveTask.start !== origStart || liveTask.dur !== origDur;
      const patch = { start: liveTask.start, dur: liveTask.dur };
      let undoMsg = null;
      const origRow = task.tech ?? '__un__';
      if (mode === 'move' && finalHover && finalHover !== origRow) {
        patch.tech = finalHover === '__un__' ? null : finalHover;
        patch.status = patch.tech == null ? 'unassigned' : (task.status === 'unassigned' ? 'upcoming' : task.status);
        const newTech = patch.tech ? TECHS.find(t => t.id === patch.tech) : null;
        undoMsg = newTech ? `Moved to ${newTech.name}` : 'Moved to Unassigned';
      } else if (moved) {
        undoMsg = mode === 'move' ? `Rescheduled "${task.title}"` : `Resized "${task.title}"`;
      }
      if (moved || patch.tech !== undefined) {
        // Flex-window guard — if the task has a customer availability window
        // and the new slot falls outside it, ask for confirmation first.
        if (task.flexEnd != null && patch.start !== undefined) {
          const ns = patch.start;
          const ne = ns + (patch.dur ?? task.dur);
          if (ns < task.flexStart || ne > task.flexEnd) {
            onFlexConflict && onFlexConflict({ task, patch, undoMsg });
            return; // task snaps back (state not updated)
          }
        }
        updateTask(task.id, patch, undoMsg);
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const slotWidth = slotWidthOverride ?? ((task.dur / hourCount) * gridWidth - 3);

  return (
    <div style={{ position: 'relative', height: '100%' }}>
      <div
        onPointerDown={(e) => { if (e.button === 0) startDrag(e, 'move'); }}
        style={{ height: '100%', cursor: 'grab', touchAction: 'none' }}
      >
        <TaskCard task={task} onClick={onClick} slotWidth={slotWidth} showTech={showTech} hideTime={hideTime} />
      </div>
      {/* Resize handles */}
      <div
        onPointerDown={(e) => { e.stopPropagation(); if (e.button === 0) startDrag(e, 'resize-left'); }}
        title="Drag to change start"
        style={{
          position: 'absolute', left: -2, top: 0, bottom: 0, width: 6,
          cursor: 'ew-resize', touchAction: 'none',
        }}
      />
      <div
        onPointerDown={(e) => { e.stopPropagation(); if (e.button === 0) startDrag(e, 'resize-right'); }}
        title="Drag to change duration"
        style={{
          position: 'absolute', right: -2, top: 0, bottom: 0, width: 6,
          cursor: 'ew-resize', touchAction: 'none',
        }}
      />
    </div>
  );
}

/* Draggable wrapper for queue cards — assign-on-drop only, no time-grid math */
function QueueCard({ task, cardWidth, dragging, setDragging, updateTask, onCardClick, showTech, hideTime, useUnscheduledCard }) {
  const isDragging = dragging && dragging.id === task.id;

  const onPointerDown = (e) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    e.preventDefault();
    window.__schedDragging = true;

    let finalHover = task.tech ?? '__un__';

    const onMove = (ev) => {
      const el = document.elementFromPoint(ev.clientX, ev.clientY);
      const row = el && el.closest('[data-row-id]');
      if (row) finalHover = row.getAttribute('data-row-id');
      setDragging({ id: task.id, mode: 'move', start: task.start, dur: task.dur, pos: { x: ev.clientX, y: ev.clientY }, techId: task.tech, hoverRowId: finalHover });
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.__schedDragging = false;
      setDragging(null);
      const origRow = task.tech ?? '__un__';
      if (finalHover && finalHover !== origRow) {
        const newTech = finalHover === '__un__' ? null : finalHover;
        const techName = newTech ? (TECHS.find(t => t.id === newTech) || {}).name : null;
        updateTask(task.id, {
          tech: newTech,
          status: newTech ? (['open', 'missed', 'unassigned'].includes(task.status) ? 'upcoming' : task.status) : 'unassigned',
        }, techName ? `Assigned to ${techName}` : 'Moved to Unassigned');
      }
    };

    setDragging({ id: task.id, mode: 'move', start: task.start, dur: task.dur, pos: { x: e.clientX, y: e.clientY }, techId: task.tech, hoverRowId: finalHover });
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  return (
    <div
      onPointerDown={onPointerDown}
      style={{
        height: '100%',
        cursor: isDragging ? 'grabbing' : 'grab',
        touchAction: 'none',
        opacity: isDragging ? 0.35 : 1,
        pointerEvents: isDragging ? 'none' : 'auto',
        transition: 'opacity 0.1s',
      }}
    >
      {useUnscheduledCard
        ? <UnscheduledTaskCard task={task} onClick={onCardClick} />
        : <TaskCard task={task} onClick={onCardClick} slotWidth={cardWidth} showTech={showTech} hideTime={hideTime} />
      }
    </div>
  );
}

/* Queue layout for missed tasks — draggable flat list with tech name + drive time */
function MissedQueue({ tasks, onCardClick, rowHeight, dragging, setDragging, updateTask }) {
  return (
    <div
      data-row-id="__un__"
      style={{ height: rowHeight, display: 'flex', alignItems: 'stretch', gap: 4, padding: '6px 8px', overflowX: 'auto' }}
    >
      {tasks.map(task => (
        <div key={task.id} style={{ width: 240, height: '100%', flexShrink: 0 }}>
          <QueueCard task={task} cardWidth={240} dragging={dragging} setDragging={setDragging} updateTask={updateTask} onCardClick={onCardClick} showTech />
        </div>
      ))}
    </div>
  );
}

/* Queue layout for unscheduled tasks — draggable flat list, no time slot */
function UnscheduledQueue({ tasks, onCardClick, rowHeight, dragging, setDragging, updateTask }) {
  return (
    <div
      data-row-id="__un__"
      style={{ height: rowHeight, display: 'flex', alignItems: 'stretch', gap: 4, padding: '6px 8px', overflowX: 'auto' }}
    >
      {tasks.map(task => (
        <div key={task.id} style={{ width: 200, height: '100%', flexShrink: 0 }}>
          <QueueCard task={task} cardWidth={200} dragging={dragging} setDragging={setDragging} updateTask={updateTask} onCardClick={onCardClick} useUnscheduledCard />
        </div>
      ))}
    </div>
  );
}

/* ── DAY VIEW — assignees on Y, hours on X ── */

/* AssigneeStack — owns the Unassigned + Technicians + Sub-contractors
   groups. Unassigned is sticky at the TOP of this wrapper for its entire
   lifetime (persistent drop target while scrolling the tech list).
   Technicians and Sub-contractors headers stick below Unassigned using a
   dynamic offset measured from Unassigned's live height. */
function AssigneeStack({
  un, techs, subs, groups, toggleGroup, renderTechRow,
  labelCol, gridWidth, firstH, hourCount, pxPerHour, rowHeight,
  isToday, nowLeft, nowInRange,
  onCardClick, updateTask, onCreateAt, dragging, setDragging, date, onFlexConflict,
}) {
  const unRef = React.useRef(null);
  const [unH, setUnH] = React.useState(0);
  const [triageMode, setTriageMode] = React.useState('unassigned');
  const [staffMode,  setStaffMode]  = React.useState('techs');

  const missed      = missedTasks();
  const unscheduled = openTasks();
  const triageCounts = { unassigned: un.length, missed: missed.length, unscheduled: unscheduled.length };
  const displayTasks = triageMode === 'missed' ? missed : triageMode === 'unscheduled' ? unscheduled : un;

  const triageLabel = triageMode === 'missed'
    ? { title: 'Missed tasks', sub: `${displayTasks.length} task${displayTasks.length === 1 ? '' : 's'} need rescheduling` }
    : triageMode === 'unscheduled'
    ? { title: 'Unscheduled tasks', sub: `${displayTasks.length} task${displayTasks.length === 1 ? '' : 's'} need confirmation` }
    : { title: 'Unassigned tasks', sub: `${displayTasks.length} task${displayTasks.length === 1 ? '' : 's'} · ${displayTasks.reduce((s,t)=>s+t.dur,0)} hrs queued` };

  React.useEffect(() => {
    if (!unRef.current) return;
    const ro = new ResizeObserver(entries => {
      for (const e of entries) setUnH(Math.round(e.contentRect.height));
    });
    ro.observe(unRef.current);
    setUnH(unRef.current.offsetHeight);
    return () => ro.disconnect();
  }, [groups.unassigned, displayTasks.length, triageMode]);

  const HOUR_HEADER_H = 42;
  const groupStickyTop = HOUR_HEADER_H + unH;

  return (
    <>
      {/* Triage row — sticky at top:42 (just under hour header) */}
      <div
        ref={unRef}
        style={{
          position: 'sticky',
          top: HOUR_HEADER_H,
          zIndex: 9,
          background: '#fff',
          boxShadow: '0 6px 14px -8px rgba(0,0,0,0.10)',
        }}
      >
        <TriageHeader
          mode={triageMode}
          setMode={setTriageMode}
          counts={triageCounts}
          open={groups.unassigned}
          onToggle={() => toggleGroup('unassigned')}
        />
        {groups.unassigned && displayTasks.length > 0 && (
          <div style={{
            display: 'grid', gridTemplateColumns: `${labelCol}px ${gridWidth}px`,
            borderBottom: '1px solid var(--color-border)',
          }}>
            <div style={{
              padding: '14px 16px 14px 18px',
              borderRight: '1px solid var(--color-border)',
              display: 'flex', flexDirection: 'column', gap: 3,
              justifyContent: 'center',
              background: '#fff',
            }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-fg)', letterSpacing: '-0.01em' }}>{triageLabel.title}</span>
              <span style={{ fontSize: 11, color: 'var(--color-fg-subtle)' }}>{triageLabel.sub}</span>
            </div>
            {triageMode === 'unscheduled' ? (
              <UnscheduledQueue tasks={displayTasks} onCardClick={onCardClick} rowHeight={rowHeight}
                dragging={dragging} setDragging={setDragging} updateTask={updateTask} />
            ) : triageMode === 'missed' ? (
              <MissedQueue tasks={displayTasks} onCardClick={onCardClick} rowHeight={rowHeight}
                dragging={dragging} setDragging={setDragging} updateTask={updateTask} />
            ) : (
              <DayGrid
                date={date} tech={null} rowTasks={displayTasks}
                firstH={firstH} hourCount={hourCount} pxPerHour={pxPerHour}
                gridWidth={gridWidth} rowHeight={rowHeight}
                isToday={isToday} nowLeft={nowLeft} nowInRange={nowInRange}
                onCardClick={onCardClick} updateTask={updateTask} onCreateAt={onCreateAt}
                dragging={dragging} setDragging={setDragging}
                onFlexConflict={onFlexConflict}
              />
            )}
          </div>
        )}
      </div>

      {/* Field Staff — header sticky BELOW Unassigned's live bottom edge */}
      <div style={{ position: 'sticky', top: groupStickyTop, zIndex: 8 }}>
        <FieldStaffHeader
          techs={techs} subs={subs}
          mode={staffMode} setMode={setStaffMode}
          open={groups.techs} onToggle={() => toggleGroup('techs')}
        />
      </div>
      {groups.techs && (staffMode === 'techs' ? techs : subs).map(renderTechRow)}
    </>
  );
}

/* Mark Out confirmation modal */
function MarkOutConfirmModal({ tech, taskCount, onConfirm, onCancel }) {
  return (
    <div className="modal-overlay open" onClick={onCancel} style={{ zIndex: 1000 }}>
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: '#fff',
          borderRadius: 12,
          boxShadow: '0 16px 48px rgba(0,0,0,0.18)',
          padding: '28px 28px 24px',
          width: 380,
          display: 'flex', flexDirection: 'column', gap: 16,
        }}
      >
        {/* Icon + title */}
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
          <div style={{
            width: 40, height: 40, borderRadius: 10,
            background: '#FEF2F2',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0,
          }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#B91C1C" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
              <circle cx="9" cy="7" r="4"/>
              <line x1="23" y1="11" x2="17" y2="11"/>
            </svg>
          </div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--color-fg)', letterSpacing: '-0.01em' }}>
              Mark out {tech.name}?
            </div>
            <div style={{ fontSize: 13, color: 'var(--color-fg-muted)', marginTop: 4, lineHeight: 1.5 }}>
              {taskCount > 0
                ? <><strong style={{ color: 'var(--color-fg)' }}>{taskCount} task{taskCount !== 1 ? 's' : ''}</strong> assigned to them today will be unassigned and moved to the queue.</>
                : 'They have no tasks scheduled today.'
              }
              {taskCount > 0 && <> You can undo this with the toast that appears.</>}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, paddingTop: 4 }}>
          <button
            onClick={onCancel}
            style={{
              height: 36, padding: '0 16px',
              background: '#fff', border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-sm)', cursor: 'pointer',
              fontSize: 13, fontWeight: 500, color: 'var(--color-fg)',
              fontFamily: 'var(--font-sans)',
            }}
          >Cancel</button>
          <button
            onClick={onConfirm}
            style={{
              height: 36, padding: '0 16px',
              background: '#B91C1C', border: 'none',
              borderRadius: 'var(--radius-sm)', cursor: 'pointer',
              fontSize: 13, fontWeight: 500, color: '#fff',
              fontFamily: 'var(--font-sans)',
            }}
          >Mark Out</button>
        </div>
      </div>
    </div>
  );
}

function DayView({ date, addrModes, setAddrMode, onCardClick, groups, toggleGroup, updateTask, onCreateAt, onMarkOut, markedOut = {} }) {
  const hours = [7,8,9,10,11,12,13,14,15,16,17,18]; // 7AM–6PM
  const firstH = hours[0], hourCount = hours.length;
  const MIN_PX_PER_HOUR = 72;        // floor — drops below only on very narrow screens
  const labelCol = 260;
  const rowHeight = 112;

  // Stretch hour columns to fill available width (Google-Calendar style).
  // Measure the scroll container's width and split it evenly across hours.
  const scrollRef = React.useRef(null);
  const [pxPerHour, setPxPerHour] = React.useState(96);
  React.useLayoutEffect(() => {
    if (!scrollRef.current) return;
    const el = scrollRef.current;
    const recompute = () => {
      const w = el.clientWidth;
      const available = Math.max(0, w - labelCol);
      const per = Math.max(MIN_PX_PER_HOUR, available / hourCount);
      setPxPerHour(per);
    };
    recompute();
    const ro = new ResizeObserver(recompute);
    ro.observe(el);
    return () => ro.disconnect();
  }, [hourCount]);
  const gridWidth = pxPerHour * hourCount;

  const [dragging, setDragging] = React.useState(null);
  const [pendingFlexMove, setPendingFlexMove] = React.useState(null);
  const handleFlexConflict = (info) => setPendingFlexMove(info);
  const [pendingMarkOut, setPendingMarkOut] = React.useState(null); // { tech, taskCount }

  // "Now" indicator — only if today is in view
  const isToday = sameDay(date, TODAY);
  const now = new Date();
  const nowHr = now.getHours() + now.getMinutes()/60;
  const nowInRange = nowHr >= firstH && nowHr <= firstH + hourCount;
  const nowLeft = ((nowHr - firstH) / hourCount) * gridWidth;

  const techs = TECHS.filter(t => t.kind === 'tech');
  const subs  = TECHS.filter(t => t.kind === 'sub');
  const un    = unassignedOn(date);

  const renderTechRow = (tech) => {
    const rowTasks = tasksForTechOn(tech.id, date);
    const totalHrs = rowTasks.reduce((s, t) => s + t.dur, 0);
    return (
      <div key={tech.id} style={{
        display: 'grid', gridTemplateColumns: `${labelCol}px ${gridWidth}px`,
        borderBottom: '1px solid var(--color-border)',
      }}>
        <TechRowLabel
          tech={tech}
          totalHours={totalHrs}
          showControls={true}
          isOut={markedOut[tech.id]?.date === fmtDate(date)}
          onMarkOut={() => {
            const isOut = markedOut[tech.id]?.date === fmtDate(date);
            if (isOut) { onMarkOut && onMarkOut(tech.id, date); return; }
            const taskCount = tasksForTechOn(tech.id, date).length;
            setPendingMarkOut({ tech, taskCount, date });
          }}
        />
        <DayGrid
          date={date} tech={tech} rowTasks={rowTasks}
          firstH={firstH} hourCount={hourCount} pxPerHour={pxPerHour}
          gridWidth={gridWidth} rowHeight={rowHeight}
          isToday={isToday} nowLeft={nowLeft} nowInRange={nowInRange}
          onCardClick={onCardClick} updateTask={updateTask} onCreateAt={onCreateAt}
          dragging={dragging} setDragging={setDragging}
          onFlexConflict={handleFlexConflict}
        />
      </div>
    );
  };

  return (
    <div ref={scrollRef} className="scroll-x" style={{ background: '#fff' }}>
      <div style={{ minWidth: labelCol + gridWidth }}>
        {/* Header row: hours */}
        <div style={{ display: 'grid', gridTemplateColumns: `${labelCol}px ${gridWidth}px`, position: 'sticky', top: 0, background: '#fff', zIndex: 10 }}>
          <div style={{
            padding: '12px 16px',
            borderRight: '1px solid var(--color-border)',
            borderBottom: '1px solid var(--color-border)',
            fontSize: 11, fontWeight: 500,
            color: 'var(--color-fg-subtle)',
            textTransform: 'uppercase', letterSpacing: '0.04em',
            display: 'flex', alignItems: 'center',
          }}>
            Assignee
          </div>
          <div style={{
            display: 'grid', gridTemplateColumns: `repeat(${hourCount}, ${pxPerHour}px)`,
            borderBottom: '1px solid var(--color-border)',
          }}>
            {hours.map(h => {
              const ap = h >= 12 ? 'PM' : 'AM';
              const dh = h > 12 ? h - 12 : (h === 0 ? 12 : h);
              return (
                <div key={h} style={{
                  padding: '12px 0 10px 10px',
                  fontSize: 11, fontWeight: 500,
                  color: 'var(--color-fg-subtle)',
                  borderLeft: '1px solid var(--color-border)',
                  letterSpacing: '-0.005em',
                }}>
                  {dh} {ap}
                </div>
              );
            })}
          </div>
        </div>

        {/* Assignee groups wrapper — position:relative so the single now-line
            can be absolutely placed across all rows at once. */}
        <div style={{ position: 'relative' }}>
          {/* Single continuous now-line spanning all rows */}
          {isToday && nowInRange && (
            <div className="now-line" style={{ left: labelCol + nowLeft }} />
          )}
          <AssigneeStack
            un={un}
            techs={techs}
            subs={subs}
            groups={groups}
            toggleGroup={toggleGroup}
            renderTechRow={renderTechRow}
            labelCol={labelCol}
            gridWidth={gridWidth}
            firstH={firstH}
            hourCount={hourCount}
            pxPerHour={pxPerHour}
            rowHeight={rowHeight}
            isToday={isToday}
            nowLeft={nowLeft}
            nowInRange={nowInRange}
            onCardClick={onCardClick}
            updateTask={updateTask}
            onCreateAt={onCreateAt}
            dragging={dragging}
            setDragging={setDragging}
            date={date}
            onFlexConflict={handleFlexConflict}
          />
        </div>
      </div>
      {dragging && (
        <TimePill
          x={dragging.pos.x} y={dragging.pos.y}
          start={dragging.start} dur={dragging.dur}
          techName={dragging.mode === 'move' && dragging.hoverRowId && dragging.hoverRowId !== (dragging.techId ?? '__un__')
            ? (dragging.hoverRowId === '__un__' ? 'Unassigned' : (TECHS.find(t => t.id === dragging.hoverRowId) || {}).name)
            : null}
        />
      )}
      {/* Flex-window conflict confirmation modal */}
      {pendingFlexMove && (
        <FlexConfirmModal
          info={pendingFlexMove}
          onConfirm={() => {
            const { task, patch, undoMsg } = pendingFlexMove;
            updateTask(task.id, patch, undoMsg);
            setPendingFlexMove(null);
          }}
          onCancel={() => setPendingFlexMove(null)}
        />
      )}
      {/* Mark Out confirmation modal */}
      {pendingMarkOut && (
        <MarkOutConfirmModal
          tech={pendingMarkOut.tech}
          taskCount={pendingMarkOut.taskCount}
          onConfirm={() => {
            onMarkOut && onMarkOut(pendingMarkOut.tech.id, pendingMarkOut.date);
            setPendingMarkOut(null);
          }}
          onCancel={() => setPendingMarkOut(null)}
        />
      )}
    </div>
  );
}

/* ── WEEK VIEW — assignees on Y, days on X ── */
function WeekView({ date, addrModes, setAddrMode, onCardClick, onDayClick, groups, toggleGroup }) {
  const ws = weekStart(date);
  const days = Array.from({ length: 7 }, (_, i) => addDays(ws, i));
  const labelCol = 260;
  const colMin = 148; // min px per day

  const techs = TECHS.filter(t => t.kind === 'tech');
  const subs  = TECHS.filter(t => t.kind === 'sub');
  const anyUn = days.some(d => unassignedOn(d).length);
  const weekUn = days.flatMap(d => unassignedOn(d));
  const [staffMode, setStaffMode] = React.useState('techs');

  const renderTechRow = (tech) => {
    const weekTasks = days.flatMap(d => tasksForTechOn(tech.id, d));
    const weekHrs = weekTasks.reduce((s, t) => s + t.dur, 0);
    return (
      <div
        key={tech.id}
        style={{
          display: 'grid',
          gridTemplateColumns: `${labelCol}px repeat(7, minmax(${colMin}px, 1fr))`,
          borderBottom: '1px solid var(--color-border)',
        }}
      >
        <TechRowLabel
          tech={tech}
          totalHours={weekHrs}
          showControls={false}
        />
        {days.map(d => {
          const dayTasks = tasksForTechOn(tech.id, d);
          return (
            <div key={d.toString()} style={{
              borderLeft: '1px solid var(--color-border)',
              padding: 6,
              minHeight: 108,
              display: 'flex', flexDirection: 'column', gap: 4,
              background: sameDay(d, TODAY) ? 'rgba(207,250,254,0.22)' : '#fff',
            }}>
              {dayTasks.slice(0, 3).map(task => (
                <TaskCardMin key={task.id} task={task} onClick={onCardClick} />
              ))}
              {dayTasks.length > 3 && (
                <div style={{ fontSize: 11, color: 'var(--color-fg-subtle)', padding: '2px 4px', fontWeight: 500 }}>
                  +{dayTasks.length - 3} more
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="scroll-x" style={{ background: '#fff' }}>
      <div style={{ minWidth: labelCol + colMin * 7 }}>
        {/* Header */}
        <div style={{ display: 'grid', gridTemplateColumns: `${labelCol}px repeat(7, minmax(${colMin}px, 1fr))`, position: 'sticky', top: 0, background: '#fff', zIndex: 10 }}>
          <div style={{
            padding: '12px 16px',
            borderRight: '1px solid var(--color-border)',
            borderBottom: '1px solid var(--color-border)',
            fontSize: 11, fontWeight: 500,
            color: 'var(--color-fg-subtle)',
            textTransform: 'uppercase', letterSpacing: '0.04em',
            display: 'flex', alignItems: 'center',
          }}>
            Assignee
          </div>
          {days.map(d => {
            const isT = sameDay(d, TODAY);
            return (
              <div
                key={d.toString()}
                onClick={() => onDayClick(d)}
                style={{
                  padding: '10px 14px',
                  borderLeft: '1px solid var(--color-border)',
                  borderBottom: '1px solid var(--color-border)',
                  cursor: 'pointer',
                  transition: 'background var(--dur-fast) var(--ease-out)',
                  display: 'flex', flexDirection: 'column', gap: 2,
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = 'var(--color-bg-subtle)'}
                onMouseLeave={(e) => e.currentTarget.style.background = ''}
              >
                <div style={{ fontSize: 10, fontWeight: 500, color: 'var(--color-fg-subtle)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  {DOW_SHORT[d.getDay()]}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  {isT ? (
                    <div style={{
                      width: 26, height: 26, borderRadius: '50%',
                      background: 'var(--color-brand-100)',
                      color: 'var(--color-brand-800)',
                      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 14, fontWeight: 600, letterSpacing: '-0.01em',
                    }}>{d.getDate()}</div>
                  ) : (
                    <span style={{ fontSize: 18, fontWeight: 600, color: 'var(--color-fg)', letterSpacing: '-0.02em' }}>
                      {pad(d.getDate())}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Group: Unassigned */}
        <GroupHeader
          label="Unassigned"
          count={weekUn.length}
          subtitle="drop here to unassign"
          accent="#A78BFA"
          open={groups.unassigned}
          onToggle={() => toggleGroup('unassigned')}
        />
        {groups.unassigned && anyUn && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: `${labelCol}px repeat(7, minmax(${colMin}px, 1fr))`,
            borderBottom: '1px solid var(--color-border)',
          }}>
            <div style={{
              padding: '14px 16px 14px 18px',
              borderRight: '1px solid var(--color-border)',
              display: 'flex', flexDirection: 'column', gap: 3,
              justifyContent: 'center',
              background: '#fff',
            }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-fg)', letterSpacing: '-0.01em' }}>Unassigned tasks</span>
              <span style={{ fontSize: 11, color: 'var(--color-fg-subtle)' }}>
                {weekUn.length} task{weekUn.length === 1 ? '' : 's'} queued this week
              </span>
            </div>
            {days.map(d => {
              const dayUn = unassignedOn(d);
              return (
                <div key={d.toString()} style={{
                  borderLeft: '1px solid var(--color-border)',
                  padding: 6,
                  minHeight: 108,
                  display: 'flex', flexDirection: 'column', gap: 4,
                  background: sameDay(d, TODAY) ? 'rgba(207,250,254,0.22)' : '#fff',
                }}>
                  {dayUn.slice(0, 3).map(task => (
                    <TaskCardMin key={task.id} task={task} onClick={onCardClick} />
                  ))}
                  {dayUn.length > 3 && (
                    <div style={{ fontSize: 11, color: 'var(--color-fg-subtle)', padding: '2px 4px', fontWeight: 500 }}>
                      +{dayUn.length - 3} more
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Group: Field Staff */}
        <FieldStaffHeader
          techs={techs} subs={subs}
          mode={staffMode} setMode={setStaffMode}
          open={groups.techs} onToggle={() => toggleGroup('techs')}
        />
        {groups.techs && (staffMode === 'techs' ? techs : subs).map(renderTechRow)}
      </div>
    </div>
  );
}

/* ── MONTH VIEW — traditional calendar grid ── */
function MonthView({ date, onDayClick, onCardClick }) {
  const first = new Date(date.getFullYear(), date.getMonth(), 1);
  const fd = first.getDay();
  const start = addDays(first, -fd); // start on Sunday
  const cells = Array.from({ length: 42 }, (_, i) => addDays(start, i));

  return (
    <div style={{ background: '#fff' }}>
      {/* DOW header */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', borderBottom: '1px solid var(--color-border)' }}>
        {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => (
          <div key={d} style={{
            padding: '12px 14px',
            fontSize: 11, fontWeight: 500,
            color: 'var(--color-fg-subtle)',
            borderRight: '1px solid var(--color-border)',
            textTransform: 'uppercase', letterSpacing: '0.04em',
          }}>{d}</div>
        ))}
      </div>

      {/* Cells */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))' }}>
        {cells.map((d, idx) => {
          const inMonth = d.getMonth() === date.getMonth();
          const isT = sameDay(d, TODAY);
          const dt = tasksOn(d);
          return (
            <div key={idx}
              onClick={() => onDayClick(d)}
              style={{
                minHeight: 120,
                padding: '8px 10px',
                borderRight: '1px solid var(--color-border)',
                borderBottom: '1px solid var(--color-border)',
                background: !inMonth ? 'var(--color-bg-subtle)' : '#fff',
                cursor: 'pointer',
                transition: 'background var(--dur-fast) var(--ease-out)',
                display: 'flex', flexDirection: 'column', gap: 4,
              }}
              onMouseEnter={(e) => { if (inMonth) e.currentTarget.style.background = 'var(--color-bg-subtle)'; }}
              onMouseLeave={(e) => { if (inMonth) e.currentTarget.style.background = '#fff'; }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 2 }}>
                {isT ? (
                  <div style={{
                    width: 24, height: 24, borderRadius: '50%',
                    background: 'var(--color-brand-100)',
                    color: 'var(--color-brand-800)',
                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 12, fontWeight: 600,
                  }}>{d.getDate()}</div>
                ) : (
                  <div style={{
                    fontSize: 13, fontWeight: inMonth ? 500 : 400,
                    color: inMonth ? 'var(--color-fg)' : 'var(--color-fg-disabled)',
                    letterSpacing: '-0.01em',
                  }}>{d.getDate()}</div>
                )}
                {dt.length > 0 && (
                  <div style={{ fontSize: 10, fontWeight: 500, color: 'var(--color-fg-subtle)' }}>
                    {dt.length} {dt.length === 1 ? 'task' : 'tasks'}
                  </div>
                )}
              </div>
              {dt.slice(0, 3).map(task => {
                const s = STATUS[task.status];
                return (
                  <div key={task.id}
                    onClick={(e) => { e.stopPropagation(); onCardClick(task); }}
                    className="task-card"
                    style={{
                      background: s.bg, borderRadius: 4,
                      padding: '3px 6px',
                      display: 'flex', alignItems: 'center', gap: 5,
                      minWidth: 0,
                    }}
                  >
                    <span className="status-tile" style={{ background: s.tile, color: s.tileInk, width: 12, height: 12 }}>
                      {STATUS_ICON[task.status]}
                    </span>
                    <span style={{ fontSize: 11, color: s.ink, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {task.title}
                    </span>
                  </div>
                );
              })}
              {dt.length > 3 && (
                <div style={{ fontSize: 11, color: 'var(--color-fg-subtle)', padding: '0 4px', fontWeight: 500 }}>
                  +{dt.length - 3} more
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

Object.assign(window, { DayView, WeekView, MonthView, AddressToggle, TechRowLabel });
