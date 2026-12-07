/* ── Scheduler Task Cards (Min / Max / Standard) ───────────────── */

/* Avatar circle */
function TechAvatar({ tech, size = 28 }) {
  if (!tech) return null;
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%',
      background: tech.color, color: '#fff',
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      fontSize: Math.round(size * 0.42), fontWeight: 600, flexShrink: 0,
      letterSpacing: '-0.01em',
    }}>{tech.id}</div>
  );
}

/* Status chip — used inside task cards, small pill with colored tile + status label */
function StatusChip({ status }) {
  const s = STATUS[status];
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
      <span className="status-tile" style={{ background: s.tile, color: s.tileInk }}>
        {STATUS_ICON[status]}
      </span>
      <span style={{ fontSize: 11, fontWeight: 500, color: s.acc, letterSpacing: '-0.005em' }}>
        {s.label}
      </span>
    </span>
  );
}

/* Pin icon (small) */
const PinIcon = ({ color }) => (
  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke={color || 'currentColor'} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
    <circle cx="12" cy="10" r="3"/>
  </svg>
);

/* Opens the location side sheet */
function openLocationMap(task, e) {
  e.stopPropagation();
  const coords = window.LOCATION_COORDS && window.LOCATION_COORDS[task.location];
  if (!coords) return;
  window.dispatchEvent(new CustomEvent('location-map-open', { detail: { task, coords } }));
}

/* Full task card — matches Figma New_Task_Card.
   Deterministic collapse: pass `slotWidth` (px) from the parent grid.
   - slotWidth < 160  → Min  (tile + title, time)
   - slotWidth < 230  → Mid  (drop the "Status" text, keep tile + ID; drop location row)
   - else             → Max  (full 4-row layout) */
function TaskCard({ task, onClick, slotWidth, hideTime, showTech }) {
  const s = STATUS[task.status];
  const w = slotWidth == null ? 9999 : slotWidth;
  const isMin = w < 160;
  const isMid = !isMin && w < 230;
  const isUnassigned = task.status === 'unassigned';
  const drive = driveFor(task);
  const borderStyle = isUnassigned
    ? '1px dashed #A78BFA'
    : '1px solid rgba(0,0,0,0.04)';

  if (isMin) {
    // Min: all 4 rows but aggressively truncated (matches Figma Min card)
    return (
      <div
        className="task-card"
        onClick={(e) => { e.stopPropagation(); onClick && onClick(task); }}
        style={{
          background: s.bg, borderRadius: 8,
          padding: '6px 8px',
          display: 'flex', flexDirection: 'column', gap: 2,
          overflow: 'hidden', height: '100%',
          boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
          border: borderStyle,
        }}
      >
        {/* Row 1: tile (shrunk status "A..." feel) + ID */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 4, minWidth: 0, flexWrap: 'nowrap' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, minWidth: 0, overflow: 'hidden', color: s.acc }}>
            <span className="status-tile" style={{ background: s.tile, color: s.tileInk, width: 14, height: 14, flexShrink: 0 }}>
              {STATUS_ICON[task.status]}
            </span>
            <span style={{ fontSize: 10, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 }}>
              {s.label}
            </span>
          </span>
          <span style={{ fontSize: 10, color: s.acc, opacity: 0.72, fontWeight: 500, flexShrink: 0, whiteSpace: 'nowrap' }}>#{task.id}</span>
        </div>
        {/* Row 2: title */}
        <div style={{
          fontSize: 11, fontWeight: 600, color: s.ink,
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
          letterSpacing: '-0.01em', lineHeight: 1.25,
        }}>{task.title}</div>
        {/* Row 3: time */}
        {!hideTime && (
          <div style={{ fontSize: 10, color: s.ink, opacity: 0.7, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {fmtTime(task.start)} · {fmtDur(task.dur)}
          </div>
        )}
        {/* Row 4: location — click to open map popover */}
        <div
          onClick={(e) => openLocationMap(task, e)}
          style={{ display: 'flex', alignItems: 'center', gap: 3, marginTop: 'auto', fontSize: 10, minWidth: 0, whiteSpace: 'nowrap', overflow: 'hidden', color: s.acc, cursor: 'pointer' }}
        >
          <PinIcon />
          <span style={{ fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', textDecoration: 'underline', textDecorationColor: 'transparent', textUnderlineOffset: 2 }}
            onMouseEnter={e => e.currentTarget.style.textDecorationColor = 'currentColor'}
            onMouseLeave={e => e.currentTarget.style.textDecorationColor = 'transparent'}
          >{task.location}</span>
        </div>
      </div>
    );
  }

  // Mid and Max share structure; Mid drops status TEXT and location row.
  return (
    <div
      className="task-card"
      onClick={(e) => { e.stopPropagation(); onClick && onClick(task); }}
      style={{
        background: s.bg,
        border: borderStyle,
        borderRadius: 8,
        padding: '7px 10px',
        display: 'flex', flexDirection: 'column', gap: 2,
        overflow: 'hidden', height: '100%',
        boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
      }}
    >
      {/* Row 1: status + ID */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, minWidth: 0, flexWrap: 'nowrap' }}>
        {isMid ? (
          <span className="status-tile" style={{ background: s.tile, color: s.tileInk, width: 16, height: 16, flexShrink: 0 }}>
            {STATUS_ICON[task.status]}
          </span>
        ) : (
          <span style={{ flexShrink: 1, minWidth: 0, overflow: 'hidden', display: 'inline-flex' }}>
            <StatusChip status={task.status} />
          </span>
        )}
        <span style={{
          fontSize: 10, color: s.acc, opacity: 0.72, fontWeight: 500,
          letterSpacing: '-0.005em', flexShrink: 0, whiteSpace: 'nowrap',
        }}>#{task.id}</span>
      </div>

      {/* Row 2: title */}
      <div style={{
        fontSize: 12, fontWeight: 600, color: s.ink,
        whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
        letterSpacing: '-0.01em', lineHeight: 1.25,
      }}>{task.title}</div>

      {/* Row 3: time range */}
      {!hideTime && (
        <div style={{
          fontSize: 11, color: s.ink, opacity: 0.75,
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
          lineHeight: 1.3,
        }}>
          {fmtTime(task.start)} – {fmtTime(task.start + task.dur)} · {fmtDur(task.dur)}
        </div>
      )}

      {/* Tech row — shown when surfaced in the missed triage queue */}
      {showTech && task.tech && (() => {
        const tech = TECHS.find(t => t.id === task.tech);
        return tech ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 1 }}>
            <TechAvatar tech={tech} size={13} />
            <span style={{ fontSize: 10, color: s.ink, opacity: 0.75, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{tech.name}</span>
          </div>
        ) : null;
      })()}

      {/* Row 4: location only (Max only) — click to open map popover */}
      {!isMid && (
        <div
          onClick={(e) => openLocationMap(task, e)}
          style={{ display: 'flex', alignItems: 'center', gap: 3, marginTop: 'auto', fontSize: 11, minWidth: 0, whiteSpace: 'nowrap', overflow: 'hidden', color: s.acc, cursor: 'pointer' }}
        >
          <PinIcon />
          <span style={{ fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', textDecoration: 'underline', textDecorationColor: 'transparent', textUnderlineOffset: 2 }}
            onMouseEnter={e => e.currentTarget.style.textDecorationColor = 'currentColor'}
            onMouseLeave={e => e.currentTarget.style.textDecorationColor = 'transparent'}
          >{task.location}</span>
        </div>
      )}
    </div>
  );
}

/* Unscheduled queue card — icon · ID · name · location, no time/status noise */
function UnscheduledTaskCard({ task, onClick }) {
  return (
    <div
      className="task-card"
      onClick={(e) => { e.stopPropagation(); onClick && onClick(task); }}
      style={{
        background: '#F8FAFF',
        border: '1.5px dashed #A78BFA',
        borderRadius: 8,
        padding: '9px 11px',
        display: 'flex', flexDirection: 'column', gap: 5,
        height: '100%', overflow: 'hidden',
        boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
      }}
    >
      {/* Row 1: unscheduled icon + task ID */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
        <span style={{
          width: 18, height: 18, borderRadius: 4,
          background: '#EDE9FE', color: '#7C3AED',
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
        }}>
          {/* calendar-clock: unscheduled */}
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="18" rx="2" strokeDasharray="3 2"/>
            <path d="M16 2v4M8 2v4M3 10h18"/>
            <circle cx="16" cy="16" r="4"/>
            <path d="M16 14v2l1 1"/>
          </svg>
        </span>
        <span style={{ fontSize: 10, color: '#7C3AED', opacity: 0.75, fontWeight: 500, whiteSpace: 'nowrap' }}>
          #{task.id}
        </span>
      </div>

      {/* Row 2: task name */}
      <div style={{
        fontSize: 12, fontWeight: 600, color: '#1E1B4B',
        whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
        letterSpacing: '-0.01em', lineHeight: 1.25,
      }}>{task.title}</div>

      {/* Row 3: location — click to open map popover */}
      <div
        onClick={(e) => openLocationMap(task, e)}
        style={{
          display: 'flex', alignItems: 'center', gap: 3,
          marginTop: 'auto', fontSize: 11, minWidth: 0,
          whiteSpace: 'nowrap', overflow: 'hidden', color: '#7C3AED', cursor: 'pointer',
        }}
      >
        <PinIcon />
        <span style={{ fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', textDecoration: 'underline', textDecorationColor: 'transparent', textUnderlineOffset: 2 }}
          onMouseEnter={e => e.currentTarget.style.textDecorationColor = 'currentColor'}
          onMouseLeave={e => e.currentTarget.style.textDecorationColor = 'transparent'}
        >{task.location}</span>
      </div>
    </div>
  );
}

/* Compact "min" card — just title + time, tile before title (for tight slots) */
function TaskCardMin({ task, onClick }) {
  const s = STATUS[task.status];
  const isUnassigned = task.status === 'unassigned';
  return (
    <div
      className="task-card"
      onClick={(e) => { e.stopPropagation(); onClick && onClick(task); }}
      style={{
        background: s.bg, borderRadius: 6,
        padding: '4px 6px',
        display: 'flex', flexDirection: 'column', gap: 1,
        overflow: 'hidden', height: '100%',
        boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
        border: isUnassigned ? '1px dashed #A78BFA' : '1px solid transparent',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 4, minWidth: 0 }}>
        <span className="status-tile" style={{ background: s.tile, color: s.tileInk, width: 14, height: 14 }}>
          {STATUS_ICON[task.status]}
        </span>
        <span style={{
          fontSize: 11, fontWeight: 600, color: s.ink,
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
          letterSpacing: '-0.01em',
        }}>{task.title}</span>
      </div>
      <div style={{ fontSize: 10, color: s.ink, opacity: 0.7, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
        {fmtTime(task.start)} · {fmtDur(task.dur)}
      </div>
    </div>
  );
}

/* Task detail modal — opened on card click */
function TaskDetailModal({ task, onClose }) {
  if (!task) return null;
  const s = STATUS[task.status];
  const tech = TECHS.find(t => t.id === task.tech);
  const drive = driveFor(task);
  return (
    <div className="modal-overlay open" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        {/* Header band with status color */}
        <div style={{ background: s.bg, padding: '16px 20px', borderTopLeftRadius: 8, borderTopRightRadius: 8, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <StatusChip status={task.status} />
            <div style={{ fontSize: 18, fontWeight: 600, color: s.ink, letterSpacing: '-0.01em', lineHeight: 1.25 }}>{task.title}</div>
            <div style={{ fontSize: 12, color: s.ink, opacity: 0.7 }}>
              #{task.id}
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', padding: 4, cursor: 'pointer', color: s.ink, opacity: 0.7, borderRadius: 4 }} aria-label="Close">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <div style={{ fontSize: 11, color: 'var(--color-fg-subtle)', fontWeight: 500, marginBottom: 2, textTransform: 'uppercase', letterSpacing: '0.04em' }}>When</div>
              <div style={{ fontSize: 13, color: 'var(--color-fg)', fontWeight: 500 }}>{fmtTime(task.start)} – {fmtTime(task.start + task.dur)}</div>
              <div style={{ fontSize: 12, color: 'var(--color-fg-subtle)' }}>{fmtDur(task.dur)}</div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: 'var(--color-fg-subtle)', fontWeight: 500, marginBottom: 2, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Location</div>
              <div style={{ fontSize: 13, color: 'var(--color-fg)', fontWeight: 500 }}>{task.location}</div>
              <div style={{ fontSize: 12, color: 'var(--color-fg-subtle)' }}>{drive.min} min · {drive.mi} mi drive</div>
            </div>
          </div>

          {tech && (
            <div style={{ padding: '12px 0', borderTop: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: 12 }}>
              <TechAvatar tech={tech} size={36} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--color-fg)' }}>{tech.name}</div>
                <div style={{ fontSize: 12, color: 'var(--color-fg-subtle)' }}>{tech.role}</div>
              </div>
              <button className="btn-text" style={{ height: 28, padding: '0 10px', fontSize: 12 }}>Reassign</button>
            </div>
          )}

          <div style={{ display: 'flex', gap: 8, paddingTop: 4 }}>
            <button className="btn-text" style={{ flex: 1 }}>View Details</button>
            <button className="btn-primary" style={{ flex: 1, height: 32 }}>Open Work Order</button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Location Side Sheet — map-only, task detail stays separate ── */
function LocationSheet({ task, coords, onClose }) {
  const containerRef = React.useRef(null);

  React.useEffect(() => {
    if (!containerRef.current || !coords) return;
    const map = L.map(containerRef.current, {
      zoomControl: true, scrollWheelZoom: true, dragging: true,
      doubleClickZoom: true, touchZoom: true, keyboard: false,
      attributionControl: false,
    }).setView([coords.lat, coords.lng], 14);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(map);

    const icon = L.divIcon({
      className: '',
      html: `<svg width="26" height="34" viewBox="0 0 26 34" fill="none">
        <path d="M13 1C6.373 1 1 6.373 1 13c0 9.5 12 21 12 21s12-11.5 12-21C25 6.373 19.627 1 13 1z"
          fill="#EF4444" stroke="white" stroke-width="1.5"/>
        <circle cx="13" cy="13" r="5" fill="white"/>
      </svg>`,
      iconSize: [26, 34], iconAnchor: [13, 34],
    });
    L.marker([coords.lat, coords.lng], { icon }).addTo(map);
    setTimeout(() => map.invalidateSize(), 60);
    return () => { map.remove(); };
  }, [coords]);

  return (
    <>
      {/* Scrim */}
      <div style={{ position: 'fixed', inset: 0, background: 'var(--color-scrim)', zIndex: 1500 }} onClick={onClose} />
      {/* Sheet */}
      <div style={{
        position: 'fixed', right: 0, top: 0, bottom: 0, width: 360,
        background: '#fff', zIndex: 1501,
        display: 'flex', flexDirection: 'column',
        boxShadow: '-8px 0 40px rgba(0,0,0,0.14)',
        animation: 'sheet-in 220ms cubic-bezier(0.16,1,0.3,1)',
      }}>
        {/* Header */}
        <div style={{ padding: '14px 16px 12px 20px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'flex-start', gap: 10, flexShrink: 0 }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: 2 }}>
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
            <circle cx="12" cy="10" r="3"/>
          </svg>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--color-fg)', letterSpacing: '-0.01em' }}>{task.location}</div>
            <div style={{ fontSize: 11, color: 'var(--color-fg-subtle)', fontFamily: 'ui-monospace, monospace', marginTop: 2, letterSpacing: '-0.01em' }}>
              {coords.lat.toFixed(4)}°N · {Math.abs(coords.lng).toFixed(4)}°W
            </div>
            <div style={{ fontSize: 11, color: 'var(--color-fg-subtle)', marginTop: 3 }}>
              {task.title} · #{task.id}
            </div>
          </div>
          <button
            onClick={onClose}
            style={{ background: 'transparent', border: 'none', padding: 4, cursor: 'pointer', color: 'var(--color-fg-muted)', borderRadius: 4, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
          </button>
        </div>
        {/* Full-height static map */}
        <div ref={containerRef} style={{ flex: '1 1 0', minHeight: 0 }} />
      </div>
    </>
  );
}

/* Self-contained overlay — mounts once at root, listens for custom event */
function LocationMapOverlay() {
  const [state, setState] = React.useState(null);
  React.useEffect(() => {
    const open = e => setState(e.detail);
    window.addEventListener('location-map-open', open);
    return () => window.removeEventListener('location-map-open', open);
  }, []);
  if (!state) return null;
  return <LocationSheet {...state} onClose={() => setState(null)} />;
}

Object.assign(window, { TechAvatar, StatusChip, TaskCard, TaskCardMin, TaskDetailModal, PinIcon, LocationMapOverlay });
