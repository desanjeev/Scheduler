/* Create-task modal, undo toast, floating time pill, drag-layer styles */


/* Small helper: format hour (e.g. 9.25 → "9:15 AM") */
function fmtHM(h) {
  const ap = h >= 12 ? 'PM' : 'AM';
  const hh = Math.floor(h), mm = Math.round((h - hh) * 60);
  const dh = hh > 12 ? hh - 12 : (hh === 0 ? 12 : hh);
  return `${dh}:${String(mm).padStart(2, '0')} ${ap}`;
}

/* Floating time pill — shown at cursor during drag/resize */
function TimePill({ x, y, start, dur, techName }) {
  return (
    <div style={{
      position: 'fixed', left: x + 16, top: y + 16,
      background: 'var(--color-fg)',
      color: '#fff',
      padding: '7px 12px',
      borderRadius: 8,
      fontSize: 12, fontWeight: 600,
      fontFamily: 'var(--font-mono, ui-monospace, monospace)',
      letterSpacing: '-0.01em',
      pointerEvents: 'none',
      zIndex: 9999,
      boxShadow: '0 8px 24px rgba(0,0,0,0.25)',
      display: 'flex', flexDirection: 'column', gap: 2,
    }}>
      <span>{fmtHM(start)} – {fmtHM(start + dur)}</span>
      {techName && (
        <span style={{ fontSize: 10, fontWeight: 500, opacity: 0.8, fontFamily: 'var(--font-sans)' }}>→ {techName}</span>
      )}
    </div>
  );
}

/* Undo toast — bottom-center, auto-dismisses (parent controls timer) */
function UndoToast({ toast, onDismiss }) {
  return (
    <div style={{
      position: 'fixed', left: '50%', bottom: 28,
      transform: 'translateX(-50%)',
      background: 'var(--color-fg)',
      color: '#fff',
      padding: '10px 12px 10px 16px',
      borderRadius: 10,
      fontSize: 13, fontWeight: 500,
      display: 'flex', alignItems: 'center', gap: 12,
      boxShadow: '0 10px 30px rgba(0,0,0,0.28)',
      zIndex: 9998,
      animation: 'toast-in 180ms cubic-bezier(0.16,1,0.3,1)',
    }}>
      <span>{toast.msg}</span>
      <button
        onClick={() => { toast.undo && toast.undo(); onDismiss(); }}
        style={{
          background: 'rgba(255,255,255,0.14)',
          border: 'none',
          color: '#fff',
          padding: '5px 10px',
          borderRadius: 6,
          fontSize: 12, fontWeight: 600,
          cursor: 'pointer',
        }}
      >Undo</button>
      <button
        onClick={onDismiss}
        style={{
          background: 'none', border: 'none',
          color: 'rgba(255,255,255,0.6)',
          cursor: 'pointer', padding: 2,
          display: 'inline-flex',
        }}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>
  );
}

/* Create-task side sheet — opens when user clicks an empty slot */
function CreateTaskModal({ ctx, onClose, onCreate }) {
  const dateStr = typeof ctx.date === 'string' ? ctx.date : fmtDate(ctx.date);
  const [title, setTitle] = React.useState('');
  const [location, setLocation] = React.useState('');
  const [customer, setCustomer] = React.useState('');
  const [start, setStart] = React.useState(ctx.start);
  const [end, setEnd] = React.useState(Math.min(FIRST_HOUR + HOUR_COUNT, ctx.start + 1));
  const [notes, setNotes] = React.useState('');
  const [hasFlex, setHasFlex] = React.useState(false);
  const [flexStart, setFlexStart] = React.useState(ctx.start);
  const [flexEnd, setFlexEnd] = React.useState(Math.min(FIRST_HOUR + HOUR_COUNT, ctx.start + 4));

  // Assignee mode: 'tech' | 'sub' | 'later'
  const ctxTech = ctx.tech ? TECHS.find(t => t.id === ctx.tech) : null;
  const [assignMode, setAssignMode] = React.useState(
    ctxTech ? ctxTech.kind : 'later'
  );
  const [tech, setTech] = React.useState(ctx.tech || '');

  const dur = Math.max(MIN_DUR, end - start);
  const assigneeList = TECHS.filter(t => t.kind === assignMode);

  const submit = () => {
    if (!title.trim()) return;
    const finalTech = assignMode === 'later' ? null : tech;
    onCreate({
      title: title.trim(),
      tech: finalTech,
      date: dateStr,
      start,
      dur,
      status: finalTech ? 'upcoming' : 'unassigned',
      location: location.trim() || 'TBD',
      customer: customer.trim() || null,
      notes: notes.trim() || null,
      driveMin: 10, driveMi: 3.0,
      flexStart: hasFlex ? flexStart : null,
      flexEnd:   hasFlex ? flexEnd   : null,
    });
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0,
        background: 'rgba(9,9,11,0.45)',
        display: 'flex', justifyContent: 'flex-end',
        zIndex: 100,
        animation: 'fade-in 120ms ease-out',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: '#fff',
          width: 480,
          maxWidth: '94vw',
          height: '100%',
          boxShadow: '-10px 0 40px rgba(0,0,0,0.25)',
          display: 'flex', flexDirection: 'column',
          animation: 'sheet-in 220ms cubic-bezier(0.16,1,0.3,1)',
        }}
      >
        {/* Header */}
        <div style={{
          padding: '18px 22px 14px',
          borderBottom: '1px solid var(--color-border)',
          display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12,
        }}>
          <div>
            <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--color-fg)', letterSpacing: '-0.015em' }}>
              Create Task
            </div>
            <div style={{ fontSize: 11, color: 'var(--color-fg-subtle)', marginTop: 2 }}>
              Step 1 of 2 · Fill in the details
            </div>
          </div>
          <button onClick={onClose} style={iconBtn}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        {/* Body — scrollable */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '4px 0' }}>
          {/* Section: Task */}
          <Section title="Task details">
            <Field label="Task name *">
              <input
                autoFocus
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="e.g. Water Heater Installation"
                style={inputStyle}
              />
            </Field>
            <Field label="Customer">
              <input
                value={customer}
                onChange={e => setCustomer(e.target.value)}
                placeholder="Select a customer (optional)"
                style={inputStyle}
              />
            </Field>
            <Field label="Job address">
              <input
                value={location}
                onChange={e => setLocation(e.target.value)}
                placeholder="Start typing an address"
                style={inputStyle}
              />
            </Field>
          </Section>

          {/* Section: Schedule */}
          <Section title="Scheduled time">
            <div style={{ fontSize: 12, color: 'var(--color-fg-subtle)', marginBottom: 6 }}>
              {dateStr}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <Field label="Start time">
                <TimeSelect value={start} onChange={(v) => { setStart(v); if (v >= end) setEnd(Math.min(FIRST_HOUR + HOUR_COUNT, v + 1)); }} />
              </Field>
              <Field label="End time">
                <TimeSelect value={end} onChange={setEnd} min={start + MIN_DUR} />
              </Field>
            </div>
            <div style={{ fontSize: 11, color: 'var(--color-fg-subtle)', marginTop: 8 }}>
              Duration: <span style={{ color: 'var(--color-fg)', fontWeight: 500 }}>{fmtDur(dur)}</span>
            </div>
          </Section>

          {/* Section: Flexibility */}
          <Section title="Customer availability (optional)">
            <div style={{ fontSize: 12, color: 'var(--color-fg-subtle)', lineHeight: 1.5 }}>
              Define when the customer is available. If the task is dragged outside this window, you'll be asked to confirm.
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
              <input
                type="checkbox" checked={hasFlex}
                onChange={e => setHasFlex(e.target.checked)}
                style={{ accentColor: 'var(--color-brand-700)', width: 14, height: 14 }}
              />
              <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--color-fg)' }}>Set flexibility window</span>
            </label>
            {hasFlex && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <Field label="Available from">
                  <TimeSelect value={flexStart} onChange={v => { setFlexStart(v); if (v >= flexEnd) setFlexEnd(Math.min(FIRST_HOUR + HOUR_COUNT, v + 2)); }} />
                </Field>
                <Field label="Available until">
                  <TimeSelect value={flexEnd} onChange={setFlexEnd} min={flexStart + MIN_DUR} />
                </Field>
              </div>
            )}
          </Section>

          {/* Section: Assignee */}
          <Section title="Who would you like to assign the task to?">
            <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
              <RadioChip label="Technician"      checked={assignMode === 'tech'}  onChange={() => { setAssignMode('tech');  setTech(''); }} />
              <RadioChip label="Sub-contractor"  checked={assignMode === 'sub'}   onChange={() => { setAssignMode('sub');   setTech(''); }} />
              <RadioChip label="Assign later"    checked={assignMode === 'later'} onChange={() => { setAssignMode('later'); setTech(''); }} />
            </div>
            {assignMode !== 'later' && (
              <div style={{
                border: '1px solid var(--color-border)', borderRadius: 10,
                maxHeight: 260, overflowY: 'auto',
              }}>
                {assigneeList.map(t => (
                  <label key={t.id}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 10,
                      padding: '10px 12px',
                      borderBottom: '1px solid var(--color-border)',
                      cursor: 'pointer',
                      background: tech === t.id ? 'var(--color-brand-50, #ecfeff)' : '#fff',
                    }}
                  >
                    <input
                      type="radio" name="assignee" value={t.id}
                      checked={tech === t.id}
                      onChange={() => setTech(t.id)}
                      style={{ accentColor: 'var(--color-brand-700, #0e7490)' }}
                    />
                    <div style={{
                      width: 28, height: 28, borderRadius: '50%',
                      background: t.color, color: '#fff',
                      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 11, fontWeight: 600,
                    }}>{t.id}</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--color-fg)', letterSpacing: '-0.01em' }}>{t.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--color-fg-subtle)' }}>{t.role} · {t.office}</div>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </Section>

          {/* Section: Notes */}
          <Section title="Notes">
            <Field label="Task notes">
              <textarea
                value={notes}
                onChange={e => setNotes(e.target.value)}
                rows={3}
                placeholder="Internal notes for the technician"
                style={{ ...inputStyle, resize: 'vertical', minHeight: 68, lineHeight: 1.4 }}
              />
            </Field>
          </Section>
        </div>

        {/* Footer */}
        <div style={{
          padding: '14px 22px',
          borderTop: '1px solid var(--color-border)',
          background: 'var(--color-bg-subtle)',
          display: 'flex', justifyContent: 'space-between', gap: 8,
        }}>
          <button onClick={onClose} style={btnGhost}>Cancel</button>
          <div style={{ display: 'flex', gap: 8 }}>
            <button style={btnGhost}>Save</button>
            <button onClick={submit} disabled={!title.trim()} style={{ ...btnPrimary, opacity: title.trim() ? 1 : 0.5 }}>
              Save &amp; Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div style={{
      padding: '18px 22px',
      borderBottom: '1px solid var(--color-border)',
    }}>
      <div style={{
        fontSize: 11, fontWeight: 600, color: 'var(--color-fg-muted)',
        textTransform: 'uppercase', letterSpacing: '0.06em',
        marginBottom: 12,
      }}>{title}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>{children}</div>
    </div>
  );
}

function RadioChip({ label, checked, onChange }) {
  return (
    <label style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      padding: '7px 12px',
      border: '1px solid ' + (checked ? 'var(--color-brand-700, #0e7490)' : 'var(--color-border-strong)'),
      borderRadius: 999,
      background: checked ? 'var(--color-brand-50, #ecfeff)' : '#fff',
      color: checked ? 'var(--color-brand-800, #155e75)' : 'var(--color-fg)',
      fontSize: 12, fontWeight: 500,
      cursor: 'pointer',
      userSelect: 'none',
    }}>
      <input
        type="radio" checked={checked} onChange={onChange}
        style={{ margin: 0, accentColor: 'var(--color-brand-700, #0e7490)' }}
      />
      {label}
    </label>
  );
}

function TimeSelect({ value, onChange, min = FIRST_HOUR }) {
  // Build 15-min options from 7:00 to 19:00
  const opts = [];
  for (let h = FIRST_HOUR; h <= FIRST_HOUR + HOUR_COUNT; h += 0.25) {
    if (h >= min) opts.push(h);
  }
  return (
    <select value={value} onChange={e => onChange(Number(e.target.value))} style={inputStyle}>
      {opts.map(h => <option key={h} value={h}>{fmtHM(h)}</option>)}
    </select>
  );
}

function Field({ label, children }) {
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
      <span style={{ fontSize: 11, fontWeight: 500, color: 'var(--color-fg-subtle)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{label}</span>
      {children}
    </label>
  );
}

const inputStyle = {
  background: '#fff',
  border: '1px solid var(--color-border-strong)',
  borderRadius: 8,
  padding: '9px 12px',
  fontSize: 14,
  fontFamily: 'inherit',
  color: 'var(--color-fg)',
  outline: 'none',
  width: '100%',
  boxSizing: 'border-box',
};
const btnGhost = {
  background: '#fff',
  border: '1px solid var(--color-border-strong)',
  color: 'var(--color-fg)',
  padding: '8px 14px',
  borderRadius: 8,
  fontSize: 13, fontWeight: 500,
  cursor: 'pointer',
  fontFamily: 'inherit',
};
const btnPrimary = {
  background: 'var(--color-fg)',
  border: '1px solid var(--color-fg)',
  color: '#fff',
  padding: '8px 14px',
  borderRadius: 8,
  fontSize: 13, fontWeight: 600,
  cursor: 'pointer',
  fontFamily: 'inherit',
};
const iconBtn = {
  background: 'transparent',
  border: 'none',
  color: 'var(--color-fg-subtle)',
  cursor: 'pointer',
  padding: 6,
  borderRadius: 6,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
};

/* ── Flex-window conflict modal ── */
function FlexConfirmModal({ info, onConfirm, onCancel }) {
  const { task, patch } = info;
  const newStart = patch.start ?? task.start;
  const newEnd   = newStart + (patch.dur ?? task.dur);
  return (
    <div className="modal-overlay open" onClick={onCancel}>
      <div className="modal-card" style={{ maxWidth: 400 }} onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div style={{ background: '#FEF2F2', padding: '16px 20px', borderTopLeftRadius: 8, borderTopRightRadius: 8, display: 'flex', alignItems: 'flex-start', gap: 12 }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: '#FEE2E2', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-danger)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
              <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
            </svg>
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--color-danger)', letterSpacing: '-0.01em', marginBottom: 4 }}>
              Outside Flexibility Window
            </div>
            <div style={{ fontSize: 12, color: 'var(--color-fg-muted)', lineHeight: 1.55 }}>
              <strong style={{ color: 'var(--color-fg)' }}>"{task.title}"</strong> has a customer availability window of{' '}
              <strong>{fmtTime(task.flexStart)}–{fmtTime(task.flexEnd)}</strong>.<br/>
              You're moving it to <strong>{fmtTime(newStart)}–{fmtTime(newEnd)}</strong>,
              which is outside that window.
            </div>
          </div>
        </div>
        {/* Body hint */}
        <div style={{ padding: '14px 20px', fontSize: 12, color: 'var(--color-fg-subtle)', borderBottom: '1px solid var(--color-border)', lineHeight: 1.55 }}>
          Confirming will override the customer's preferred availability. Consider contacting them first.
        </div>
        {/* Footer */}
        <div style={{ padding: '14px 20px', display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <button onClick={onCancel} style={btnGhost}>Keep Original</button>
          <button onClick={onConfirm} style={{ ...btnPrimary, background: 'var(--color-danger)', borderColor: 'var(--color-danger)' }}>
            Confirm Move
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Leaflet routes map (OpenStreetMap — no token needed) ── */

/* Coordinates defined here so they're never served from a stale cache */
const MAP_DEPOT = { lat: 33.7490, lng: -84.3880 }; // Swivl HQ — Atlanta, GA
const MAP_LOCS = {
  'Riverton':       { lat: 33.5726, lng: -84.4133 },
  'Riverton HOA':   { lat: 33.5760, lng: -84.4090 },
  'Hedge Hollow':   { lat: 33.8367, lng: -84.3644 },
  'Kemper':         { lat: 33.9784, lng: -84.6155 },
  'Smith Res.':     { lat: 33.8840, lng: -84.5144 },
  'Davis Home':     { lat: 33.7748, lng: -84.2963 },
  'Wexford':        { lat: 34.1015, lng: -84.5194 },
  'Acme Warehouse': { lat: 33.6407, lng: -84.4277 },
  'Oakridge':       { lat: 33.8076, lng: -84.1702 },
  'Pelton Plaza':   { lat: 33.7843, lng: -84.3832 },
  'Ashby Ave':      { lat: 33.7346, lng: -84.4205 },
  'Johnson Res.':   { lat: 33.8551, lng: -84.2172 },
  'Pine Creek':     { lat: 33.5440, lng: -84.2337 },
  'Greenfield':     { lat: 34.0754, lng: -84.2941 },
  'Berkshire':      { lat: 33.3969, lng: -84.5955 },
  'Lakeview':       { lat: 33.9296, lng: -84.3654 },
  'Oaks Estate':    { lat: 33.9526, lng: -84.5499 },
  'Westfield':      { lat: 33.9462, lng: -84.3346 },
  'Downtown':       { lat: 33.7490, lng: -84.3880 },
  'Summit Ridge':   { lat: 34.2370, lng: -84.4913 },
  'Elmhurst Park':  { lat: 33.6795, lng: -84.4394 },
  'Brookline HOA':  { lat: 34.0232, lng: -84.3616 },
  'Brookvale':      { lat: 33.8893, lng: -84.3082 },
  'Dover Res.':     { lat: 33.6534, lng: -84.4490 },
  'Maple Glen':     { lat: 33.9412, lng: -84.2135 },
  'Ridgeway':       { lat: 34.0289, lng: -84.1984 },
  'New Client':     { lat: 33.7900, lng: -84.3950 },
  'Downtown HQ':    { lat: 33.7520, lng: -84.3900 },
  'New Branch':     { lat: 33.8360, lng: -84.3820 },
  'Lakeside HOA':   { lat: 33.9300, lng: -84.3700 },
  'Brookline':      { lat: 34.0200, lng: -84.3600 },
};

function RoutesMapbox({ techIds, display, visibleIds, allVisible, toggleTech, toggleAll, unassigned = [], flex = '0 0 230px' }) {
  const containerRef  = React.useRef(null);
  const mapRef        = React.useRef(null);
  const routeGroupRef = React.useRef(null);
  const tileLayerRef  = React.useRef(null);
  const [satellite, setSatellite] = React.useState(false);
  const [mapReady, setMapReady]   = React.useState(false);
  /* Init Leaflet map once */
  React.useEffect(() => {
    if (!containerRef.current || !window.L) return;
    const L = window.L;
    const map = L.map(containerRef.current, {
      center: [MAP_DEPOT.lat, MAP_DEPOT.lng],
      zoom: 10,
      zoomControl: false,
    });
    L.control.zoom({ position: 'topright' }).addTo(map);
    tileLayerRef.current = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap', maxZoom: 19,
    }).addTo(map);
    routeGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;
    /* invalidateSize after panel slide-in animation completes */
    setTimeout(() => map.invalidateSize(), 250);
    setMapReady(true);
    return () => { map.remove(); mapRef.current = null; routeGroupRef.current = null; tileLayerRef.current = null; setMapReady(false); };
  }, []);

  /* Redraw routes + markers when visibility or order changes */
  const routeHash = visibleIds.map(id => (display[id] || []).map(t => t.id).join(',')).join('|') + '|u:' + unassigned.map(t => t.id).join(',');
  React.useEffect(() => {
    if (!mapReady || !mapRef.current || !routeGroupRef.current) return;
    const L = window.L;
    const group = routeGroupRef.current;
    group.clearLayers();

    /* Depot — Swivl HQ marker */
    group.addLayer(L.marker([MAP_DEPOT.lat, MAP_DEPOT.lng], {
      icon: L.divIcon({
        html: `<div style="display:flex;flex-direction:column;align-items:center;">
          <div style="width:30px;height:30px;border-radius:50%;background:#18181B;color:#fff;font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center;border:2.5px solid #fff;box-shadow:0 3px 10px rgba(0,0,0,0.4);font-family:sans-serif;">S</div>
          <div style="background:#18181B;color:#fff;font-size:9px;font-weight:600;padding:2px 8px;border-radius:10px;margin-top:3px;white-space:nowrap;font-family:sans-serif;box-shadow:0 1px 4px rgba(0,0,0,0.3);letter-spacing:0.02em;">Swivl HQ</div>
        </div>`,
        className: '', iconSize: [90, 52], iconAnchor: [45, 15],
      }),
      zIndexOffset: 1000,
    }));

    visibleIds.forEach(id => {
      const tech   = TECHS.find(t => t.id === id);
      const col    = tech?.color ?? '#888';
      const tTasks = display[id] || [];
      const latLngs = tTasks.map(t => { const c = MAP_LOCS[t.location]; return c ? [c.lat, c.lng] : null; }).filter(Boolean);
      if (!latLngs.length) return;

      /* Route polyline depot → stops */
      group.addLayer(L.polyline([[MAP_DEPOT.lat, MAP_DEPOT.lng], ...latLngs], {
        color: col, weight: 2.5, opacity: 0.85, dashArray: '6 5',
      }));

      /* Numbered stop markers */
      tTasks.forEach((task, si) => {
        const c = MAP_LOCS[task.location];
        if (!c) return;
        group.addLayer(
          L.marker([c.lat, c.lng], {
            icon: L.divIcon({
              html: `<div style="width:20px;height:20px;border-radius:50%;background:${col};color:#fff;font-size:9px;font-weight:700;display:flex;align-items:center;justify-content:center;border:2px solid #fff;box-shadow:0 1px 5px rgba(0,0,0,0.28);font-family:sans-serif;">${si + 1}</div>`,
              className: '', iconSize: [20, 20], iconAnchor: [10, 10],
            }),
          }).bindTooltip(`<b>${task.title}</b><br/>${task.location} · ${fmtTime(task.start)}`, { direction: 'top', offset: [0, -12] })
        );
      });
    });

    /* ── Unassigned task pins — no route lines, visually distinct ── */
    /* Small deterministic offset so pins don't sit on top of assigned-task route endpoints */
    const uOffset = (id) => {
      let h = 0;
      for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
      const angle = (h % 628) / 100;
      const r = 0.006;
      return { lat: Math.sin(angle) * r, lng: Math.cos(angle) * r };
    };
    unassigned.forEach(task => {
      const c = MAP_LOCS[task.location];
      if (!c) return;
      const off = uOffset(task.id);
      group.addLayer(
        L.marker([c.lat + off.lat, c.lng + off.lng], {
          icon: L.divIcon({
            html: `<div style="width:22px;height:22px;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center;border:2px dashed #F59E0B;box-shadow:0 2px 6px rgba(0,0,0,0.18);font-family:sans-serif;">
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/></svg>
            </div>`,
            className: '', iconSize: [22, 22], iconAnchor: [11, 11],
          }),
          zIndexOffset: 500,
        }).bindTooltip(`<b>${task.title}</b><br/>${task.location} · Unassigned`, { direction: 'top', offset: [0, -12] })
      );
    });
  }, [mapReady, routeHash]);

  /* Satellite ↔ street toggle */
  const handleStyleToggle = () => {
    if (!mapRef.current || !window.L) return;
    const L = window.L;
    const map = mapRef.current;
    const next = !satellite;
    setSatellite(next);
    map.removeLayer(tileLayerRef.current);
    tileLayerRef.current = next
      ? L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { attribution: '© Esri', maxZoom: 19 }).addTo(map)
      : L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap', maxZoom: 19 }).addTo(map);
    /* Keep route group on top */
    map.removeLayer(routeGroupRef.current);
    routeGroupRef.current.addTo(map);
  };

  return (
    <div style={{ borderBottom: '1px solid var(--color-border)', position: 'relative', flex }}>
      <div ref={containerRef} style={{ width: '100%', height: '100%' }} />

      {/* Satellite / street toggle */}
      <button onClick={handleStyleToggle} style={{
        position: 'absolute', top: 8, left: 8, height: 26, padding: '0 10px',
        border: 'none', borderRadius: 5, fontSize: 10, fontWeight: 600,
        background: 'rgba(255,255,255,0.92)', color: 'var(--color-fg)',
        cursor: 'pointer', fontFamily: 'var(--font-sans)',
        backdropFilter: 'blur(4px)', boxShadow: '0 1px 4px rgba(0,0,0,0.18)',
        display: 'flex', alignItems: 'center', gap: 5, zIndex: 1000,
      }}>
        {satellite
          ? <><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/></svg>Map</>
          : <><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>Satellite</>
        }
      </button>

      {/* Filter chips — overlay at bottom of map */}
      <div style={{ position: 'absolute', bottom: 8, left: 8, right: 8, display: 'flex', gap: 4, flexWrap: 'wrap', pointerEvents: 'none', zIndex: 1000 }}>
        <button onClick={toggleAll} style={{
          height: 22, padding: '0 8px', borderRadius: 99, fontSize: 10, fontWeight: 600,
          border: '1px solid ' + (allVisible ? 'var(--color-zinc-700)' : 'rgba(0,0,0,0.15)'),
          background: allVisible ? 'var(--color-zinc-800)' : 'rgba(255,255,255,0.9)',
          color: allVisible ? '#fff' : 'var(--color-fg-subtle)',
          cursor: 'pointer', fontFamily: 'var(--font-sans)', transition: 'all 0.12s',
          pointerEvents: 'all', backdropFilter: 'blur(4px)', boxShadow: '0 1px 3px rgba(0,0,0,0.12)',
        }}>All</button>
        {techIds.map(id => {
          const tech = TECHS.find(t => t.id === id);
          const on   = visibleIds.includes(id);
          return (
            <button key={id} onClick={() => toggleTech(id)} style={{
              height: 22, padding: '0 7px', borderRadius: 99, fontSize: 10, fontWeight: 600,
              border: '1px solid ' + (on ? tech?.color ?? '#888' : 'rgba(0,0,0,0.15)'),
              background: on ? (tech?.color ?? '#888') : 'rgba(255,255,255,0.9)',
              color: on ? '#fff' : 'var(--color-fg-subtle)',
              cursor: 'pointer', fontFamily: 'var(--font-sans)', transition: 'all 0.12s',
              pointerEvents: 'all', backdropFilter: 'blur(4px)', boxShadow: '0 1px 3px rgba(0,0,0,0.10)',
            }}>{id}</button>
          );
        })}
      </div>
    </div>
  );
}

/* ── Route conflict helpers ── */
function haversineMin(a, b) {
  const R = 6371;
  const dLat = (b.lat - a.lat) * Math.PI / 180;
  const dLng = (b.lng - a.lng) * Math.PI / 180;
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * Math.PI / 180) * Math.cos(b.lat * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
  return Math.round((2 * R * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s)) / 40 + 3 / 60) * 60);
}
function coordsFor(loc) { return MAP_LOCS[loc] || MAP_DEPOT; }

function snapTo15(t) { return Math.ceil(t * 4) / 4; }

/* ── Cost settings ── */
const DEFAULT_COST = { laborRate: 35, costPerMile: 0.67, revenuePerHour: 125 };
function loadCostSettings() {
  try { return { ...DEFAULT_COST, ...JSON.parse(localStorage.getItem('swivl_cost_settings') || '{}') }; }
  catch { return { ...DEFAULT_COST }; }
}
function saveCostSettings(s) { try { localStorage.setItem('swivl_cost_settings', JSON.stringify(s)); } catch {} }

/* Route distance in miles for a given task order (id array), depot → stops */
function routeMiles(tasks, orderedIds) {
  const byId = Object.fromEntries(tasks.map(t => [t.id, t]));
  let km = 0;
  for (let i = 0; i < orderedIds.length; i++) {
    const from = i === 0 ? MAP_DEPOT : coordsFor(byId[orderedIds[i - 1]]?.location);
    const to = coordsFor(byId[orderedIds[i]]?.location);
    if (from && to) km += Math.max(0, haversineMin(from, to) - 3) * (40 / 60);
  }
  return km * 0.621371; // km → miles
}

/* Compare current vs optimized schedules → hours + miles saved */
function computeOptSavings(byTech, optResults) {
  let hoursSaved = 0, milesSaved = 0;
  Object.entries(byTech).forEach(([techId, tasks]) => {
    const result = optResults[techId];
    if (!result || tasks.length < 2) return;
    const sorted = [...tasks].sort((a, b) => a.start - b.start);
    milesSaved += Math.max(0,
      routeMiles(tasks, sorted.map(t => t.id)) -
      routeMiles(tasks, result.schedule.slice().sort((a, b) => a.newStart - b.newStart).map(s => s.id))
    );
    const optSched = result.schedule.slice().sort((a, b) => a.newStart - b.newStart);
    const lastTask = tasks.find(t => t.id === optSched[optSched.length - 1]?.id);
    if (lastTask) {
      const curWindow = (sorted[sorted.length - 1].start + sorted[sorted.length - 1].dur) - sorted[0].start;
      const optWindow = (optSched[optSched.length - 1].newStart + lastTask.dur) - optSched[0].newStart;
      hoursSaved += Math.max(0, curWindow - optWindow);
    }
  });
  return { hoursSaved, milesSaved };
}

/* ── Cost Savings Modal ── */
function CostSavingsModal({ byTech, optResults, techCount, onApprove, onCancel }) {
  const [cfg, setCfg] = React.useState(() => loadCostSettings());
  const [editKey, setEditKey] = React.useState(null);
  const [editVal, setEditVal] = React.useState('');

  const { hoursSaved, milesSaved } = React.useMemo(() => computeOptSavings(byTech, optResults), []);
  const alreadyOptimal = hoursSaved < 0.05 && milesSaved < 0.5;

  const labor       = hoursSaved  * cfg.laborRate;
  const vehicle     = milesSaved  * cfg.costPerMile;
  const opportunity = hoursSaved  * cfg.revenuePerHour;
  const total       = labor + vehicle + opportunity;

  const fmtUSD = n => n < 1 ? '<$1' : `$${Math.round(n).toLocaleString()}`;
  const fmtH   = h => h < 0.1 ? '<0.1h' : `${h.toFixed(1)}h`;
  const fmtMi  = m => m < 0.5 ? '<1 mi' : `${Math.round(m)} mi`;

  const startEdit = (key, val) => { setEditKey(key); setEditVal(String(val)); };
  const commitEdit = () => {
    if (!editKey) return;
    const n = parseFloat(editVal);
    if (!isNaN(n) && n >= 0) { const next = { ...cfg, [editKey]: n }; setCfg(next); saveCostSettings(next); }
    setEditKey(null);
  };

  const rows = [
    { label: 'Labor',       icon: '⏱', amount: labor,       detail: `${fmtH(hoursSaved)} saved · ${techCount} techs`,  key: 'laborRate',      unit: '$/hr'  },
    { label: 'Vehicle',     icon: '🚗', amount: vehicle,     detail: `${fmtMi(milesSaved)} saved`,                       key: 'costPerMile',    unit: '$/mi'  },
    { label: 'Opportunity', icon: '💼', amount: opportunity, detail: `${fmtH(hoursSaved)} freed up`,                      key: 'revenuePerHour', unit: '$/hr rev' },
  ];

  const accentGreen = '#15803D';

  return (
    <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.45)', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', zIndex: 2000, animation: 'fade-in 180ms ease' }}
      onClick={e => { if (e.target === e.currentTarget) onCancel(); }}>
      <div style={{ background: '#fff', borderRadius: '16px 16px 0 0', padding: '20px 20px 20px', boxShadow: '0 -8px 40px rgba(0,0,0,0.18)', animation: 'modal-in 220ms cubic-bezier(0.16,1,0.3,1)', maxHeight: '85%', overflowY: 'auto' }}>

        {/* Drag handle */}
        <div style={{ width: 36, height: 4, borderRadius: 2, background: 'var(--color-zinc-200)', margin: '-8px auto 16px' }} />

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--color-fg)', letterSpacing: '-0.01em' }}>Estimated Savings</div>
            <div style={{ fontSize: 11, color: 'var(--color-fg-muted)', marginTop: 2 }}>{techCount} techs · tap rate to edit</div>
          </div>
          {alreadyOptimal
            ? <span style={{ fontSize: 10, fontWeight: 700, padding: '4px 10px', borderRadius: 20, background: '#DCFCE7', color: accentGreen, letterSpacing: '0.02em' }}>ALREADY OPTIMAL</span>
            : <span style={{ fontSize: 10, fontWeight: 700, padding: '4px 10px', borderRadius: 20, background: '#FEF3C7', color: '#92400E', letterSpacing: '0.02em' }}>ESTIMATED</span>
          }
        </div>

        {/* Breakdown cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12 }}>
          {rows.map(row => (
            <div key={row.key} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', background: '#F9FAFB', borderRadius: 10, border: '1px solid var(--color-border)' }}>
              {/* Icon */}
              <div style={{ width: 36, height: 36, borderRadius: 8, background: '#fff', border: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0 }}>
                {row.icon}
              </div>
              {/* Label + detail */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-fg)' }}>{row.label}</div>
                <div style={{ fontSize: 11, color: 'var(--color-fg-muted)', marginTop: 1 }}>{row.detail}</div>
              </div>
              {/* Amount */}
              <div style={{ fontSize: 16, fontWeight: 800, color: row.amount < 1 ? 'var(--color-fg-muted)' : accentGreen, minWidth: 44, textAlign: 'right' }}>
                {fmtUSD(row.amount)}
              </div>
              {/* Editable rate chip */}
              <div>
                {editKey === row.key ? (
                  <input autoFocus type="number" min="0" value={editVal}
                    onChange={e => setEditVal(e.target.value)}
                    onBlur={commitEdit} onKeyDown={e => e.key === 'Enter' && commitEdit()}
                    style={{ width: 68, fontSize: 12, border: `1px solid ${accentGreen}`, borderRadius: 6, padding: '4px 6px', outline: 'none', fontFamily: 'inherit', textAlign: 'right', background: '#fff' }} />
                ) : (
                  <button onClick={() => startEdit(row.key, cfg[row.key])}
                    style={{ fontSize: 11, fontWeight: 500, color: 'var(--color-fg-muted)', padding: '4px 8px', borderRadius: 6, background: '#fff', border: '1px solid var(--color-border)', cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', gap: 4 }}>
                    {cfg[row.key]} {row.unit}
                    <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Total savings banner */}
        <div style={{ background: total < 1 ? '#F9FAFB' : 'linear-gradient(135deg, #DCFCE7 0%, #D1FAE5 100%)', borderRadius: 10, padding: '14px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, border: `1px solid ${total < 1 ? 'var(--color-border)' : '#BBF7D0'}` }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 600, color: total < 1 ? 'var(--color-fg-muted)' : '#166534', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Estimated Savings</div>
            <div style={{ fontSize: 10, color: total < 1 ? 'var(--color-fg-muted)' : '#15803D', marginTop: 2 }}>Labor + Vehicle + Opportunity</div>
          </div>
          <div style={{ fontSize: 26, fontWeight: 900, color: total < 1 ? 'var(--color-fg-muted)' : accentGreen, letterSpacing: '-0.02em' }}>{fmtUSD(total)}</div>
        </div>

        {/* Action buttons */}
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={onCancel} style={{ flex: 1, height: 40, borderRadius: 10, border: '1px solid var(--color-border)', background: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', color: 'var(--color-fg)' }}>
            Cancel
          </button>
          <button onClick={onApprove} style={{ flex: 2, height: 40, borderRadius: 10, border: 'none', background: 'var(--color-brand-600)', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/><path d="M19 3v4M21 5h-4"/></svg>
            Approve & Optimize
          </button>
        </div>
      </div>
    </div>
  );
}

function conflictSuggestion(c) {
  const BUFFER = 5 / 60; // 5-min breathing room
  if (c.type === 'overlap') {
    return { taskId: c.b.id, title: c.b.title, newStart: snapTo15(c.a.start + c.a.dur + BUFFER) };
  }
  // drive time: need full driveMin gap after prev task ends
  return { taskId: c.b.id, title: c.b.title, newStart: snapTo15(c.a.start + c.a.dur + c.driveMin / 60) };
}

function ChevronSvg({ up }) {
  return (
    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={up ? { transform: 'rotate(180deg)' } : undefined}>
      <polyline points="6 9 12 15 18 9"/>
    </svg>
  );
}

/* ── Send Confirmation Modal ── */
function SendConfirmModal({ byTech, conflicts, optimized, onConfirm, onCancel }) {
  const techIds = Object.keys(byTech);
  const hasConflicts = conflicts.length > 0;

  return (
    <div style={{
      position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.45)',
      display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
      zIndex: 2000, animation: 'fade-in 180ms ease',
    }}>
      <div style={{
        width: '100%', background: '#fff',
        borderRadius: '12px 12px 0 0', boxShadow: '0 -4px 24px rgba(0,0,0,0.12)',
        animation: 'modal-in 220ms cubic-bezier(0.16,1,0.3,1)',
        maxHeight: '85%', display: 'flex', flexDirection: 'column',
      }}>
        {/* Header */}
        <div style={{ padding: '14px 16px 10px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 28, height: 28, borderRadius: 6, background: '#F0FDF4', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#15803D" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-fg)' }}>Send Route to Technicians</div>
            <div style={{ fontSize: 11, color: 'var(--color-fg-subtle)', marginTop: 1 }}>
              {techIds.length} tech{techIds.length !== 1 ? 's' : ''} · {Object.values(byTech).reduce((s, t) => s + t.length, 0)} stops
            </div>
          </div>
          <button onClick={onCancel} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-fg-subtle)', padding: 4, borderRadius: 4, display: 'inline-flex' }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
          </button>
        </div>

        {/* Conflict warning banner */}
        {hasConflicts && (
          <div style={{ margin: '10px 16px 0', padding: '8px 10px', background: '#FEF3C7', border: '1px solid #FDE68A', borderRadius: 7, display: 'flex', alignItems: 'flex-start', gap: 8 }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#B45309" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" style={{ marginTop: 1, flexShrink: 0 }}>
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
              <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
            </svg>
            <div>
              <div style={{ fontSize: 11, fontWeight: 600, color: '#92400E' }}>
                {conflicts.length} unresolved conflict{conflicts.length !== 1 ? 's' : ''} — sending as-is
              </div>
              <div style={{ fontSize: 10, color: '#B45309', marginTop: 2 }}>
                Technicians will receive the route with these conflicts. You can resolve them after sending.
              </div>
            </div>
          </div>
        )}

        {/* Tech list */}
        <div style={{ overflowY: 'auto', flex: '1 1 0', padding: '10px 16px', display: 'flex', flexDirection: 'column', gap: 6 }}>
          {techIds.map(id => {
            const tech = TECHS.find(t => t.id === id);
            const tasks = byTech[id] || [];
            const techConflicts = conflicts.filter(c => c.tech?.id === id);
            return (
              <div key={id} style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '8px 10px', borderRadius: 7,
                border: '1px solid var(--color-border)',
                background: techConflicts.length > 0 ? '#FFFBEB' : '#FAFAFA',
              }}>
                <TechAvatar tech={tech} size={28} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-fg)' }}>{tech?.name ?? id}</div>
                  <div style={{ fontSize: 10, color: 'var(--color-fg-subtle)', marginTop: 1 }}>
                    {tasks.length} stop{tasks.length !== 1 ? 's' : ''}
                    {techConflicts.length > 0 && (
                      <span style={{ color: '#B45309', fontWeight: 500 }}> · {techConflicts.length} conflict{techConflicts.length !== 1 ? 's' : ''}</span>
                    )}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke={techConflicts.length > 0 ? '#B45309' : '#15803D'} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                    {techConflicts.length > 0
                      ? <><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></>
                      : <><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></>
                    }
                  </svg>
                  <span style={{ fontSize: 10, fontWeight: 500, color: techConflicts.length > 0 ? '#B45309' : '#15803D' }}>
                    {techConflicts.length > 0 ? 'Has conflicts' : 'Ready'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer actions */}
        <div style={{ padding: '10px 16px 16px', borderTop: '1px solid var(--color-border)', display: 'flex', gap: 8 }}>
          <button onClick={onCancel} style={{
            flex: 1, height: 36, borderRadius: 8, border: '1px solid var(--color-border)',
            background: '#fff', fontSize: 13, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit',
            color: 'var(--color-fg)',
          }}>
            Cancel
          </button>
          <button onClick={onConfirm} style={{
            flex: 2, height: 36, borderRadius: 8, border: 'none',
            background: hasConflicts ? '#B45309' : '#15803D',
            color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
          }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>
            {hasConflicts ? 'Send Anyway' : 'Confirm & Send'}
          </button>
        </div>
      </div>
    </div>
  );
}

function ConflictRow({ c, suggestion }) {
  const isOverlap = c.type === 'overlap';
  return (
    <div style={{ padding: '7px 10px', borderTop: '1px solid #FDE68A', background: isOverlap ? '#FFF5F5' : '#FFFBEB' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 3 }}>
        <TechAvatar tech={c.tech} size={13} />
        <span style={{ fontSize: 10, fontWeight: 600, color: isOverlap ? '#991B1B' : '#92400E', flex: 1 }}>{c.tech?.name}</span>
        <span style={{ fontSize: 9, fontWeight: 700, padding: '1px 5px', borderRadius: 3, background: isOverlap ? '#FCA5A5' : '#FCD34D', color: isOverlap ? '#7F1D1D' : '#78350F' }}>
          {isOverlap ? 'OVERLAP' : 'DRIVE TIME'}
        </span>
      </div>
      <div style={{ fontSize: 11, color: 'var(--color-fg-muted)', paddingLeft: 18 }}>
        {isOverlap ? (
          <>
            <span style={{ fontWeight: 500, color: 'var(--color-fg)' }}>"{c.a.title}"</span> ends {fmtTime(c.a.start + c.a.dur)}
            {' · '}
            <span style={{ fontWeight: 500, color: 'var(--color-fg)' }}>"{c.b.title}"</span> starts {fmtTime(c.b.start)}
            <div style={{ color: '#B91C1C', fontWeight: 500, marginTop: 1 }}>{c.overlapMin}m overlap</div>
          </>
        ) : (
          <>
            <span style={{ fontWeight: 500, color: 'var(--color-fg)' }}>"{c.a.title}"</span>
            {' → '}
            <span style={{ fontWeight: 500, color: 'var(--color-fg)' }}>"{c.b.title}"</span>
            <div style={{ color: '#B45309', fontWeight: 500, marginTop: 1 }}>~{c.driveMin}m drive · {c.gapMin}m gap · {c.shortfallMin}m short</div>
          </>
        )}
      </div>
    </div>
  );
}

/* ── Route panel — "Route Optimization" side sheet ── */
function RoutePanel({ tasks, date, onClose, onApply, showToast }) {
  const [optimized, setOptimized]       = React.useState(false);
  const [optResults, setOptResults]     = React.useState(null);
  const [showOptDetails, setShowOptDetails] = React.useState(false);
  const [showAllConflicts, setShowAllConflicts] = React.useState(false);
  const [preOptConflictCount, setPreOptConflictCount] = React.useState(null);
  const [hasManualEdit, setHasManualEdit] = React.useState(false);
  const [editedTaskIds, setEditedTaskIds] = React.useState(new Set());
  const [editedTaskChanges, setEditedTaskChanges] = React.useState([]);
  const [showSavingsModal, setShowSavingsModal] = React.useState(false);
  const [pendingOptData, setPendingOptData] = React.useState(null); // { opts, order }
  const isMounted = React.useRef(false);
  const prevTasksRef = React.useRef(null);
  const [routeOrder, setRouteOrder] = React.useState(null); // { [techId]: Task[] } — display order

  const dateStr = fmtDate(date);

  const dayTasks = tasks.filter(t => t.date === dateStr && t.tech && t.status !== 'unassigned');
  const unassignedDayTasks = tasks.filter(t => t.date === dateStr && (!t.tech || t.status === 'unassigned'));

  const byTech = {};
  dayTasks.forEach(t => {
    if (!byTech[t.tech]) byTech[t.tech] = [];
    byTech[t.tech].push(t);
  });

  /* Fingerprint that changes whenever current-day task data changes */
  const dayTasksKey = JSON.stringify(dayTasks.map(t => [t.id, t.start, t.dur, t.tech, t.location]));

  /* Display order: post-opt sequence (but always uses fresh task objects),
     or natural start-time order when no optimization has run.
     Keeping task objects fresh ensures the map re-renders on manual edits. */
  const display = React.useMemo(() => {
    if (!routeOrder) {
      const r = {};
      Object.keys(byTech).forEach(id => { r[id] = [...byTech[id]].sort((a, b) => a.start - b.start); });
      return r;
    }
    const r = {};
    Object.keys(routeOrder).forEach(techId => {
      const freshById = Object.fromEntries((byTech[techId] || []).map(t => [t.id, t]));
      r[techId] = routeOrder[techId]
        .map(old => freshById[old.id] || null)
        .filter(Boolean);
      const optIds = new Set(r[techId].map(t => t.id));
      (byTech[techId] || []).filter(t => !optIds.has(t.id)).forEach(t => r[techId].push(t));
    });
    Object.keys(byTech).forEach(techId => {
      if (!r[techId]) r[techId] = [...byTech[techId]].sort((a, b) => a.start - b.start);
    });
    return r;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routeOrder, dayTasksKey]);

  /* Conflict detection — overlap (red) + infeasible drive time (amber).
     Computed from display order (reflects actual route sequence).
     Advisory only — does not block sending. */
  const conflicts = React.useMemo(() => {
    const result = [];
    Object.entries(display).forEach(([techId, tTasks]) => {
      const tech = TECHS.find(t => t.id === techId);
      const sorted = [...tTasks].sort((a, b) => a.start - b.start);
      for (let i = 1; i < sorted.length; i++) {
        const prev = sorted[i - 1], curr = sorted[i];
        const gapMin = (curr.start - (prev.start + prev.dur)) * 60;
        if (gapMin < 0) {
          result.push({ type: 'overlap', tech, a: prev, b: curr, overlapMin: Math.round(-gapMin) });
        } else {
          const driveMin = haversineMin(coordsFor(prev.location), coordsFor(curr.location));
          if (gapMin < driveMin) {
            result.push({ type: 'drive', tech, a: prev, b: curr, driveMin, gapMin: Math.round(gapMin), shortfallMin: Math.round(driveMin - gapMin) });
          }
        }
      }
    });
    return result;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [display]);
  const techIds = Object.keys(display).slice(0, 8);

  /* ── Filter chips — map-view only, resets each session ── */
  const [visibleTechs, setVisibleTechs] = React.useState(null); // null = all visible
  const visibleSet = visibleTechs || new Set(techIds);
  const allVisible = visibleSet.size === techIds.length;

  const toggleTech = (id) => {
    setVisibleTechs(prev => {
      const cur = prev ? new Set(prev) : new Set(techIds);
      if (cur.has(id)) cur.delete(id); else cur.add(id);
      return new Set(cur);
    });
  };
  const toggleAll = () => {
    if (allVisible) setVisibleTechs(new Set());
    else setVisibleTechs(new Set(techIds));
  };

  /* IDs visible on the map */
  const visibleIds = techIds.filter(id => visibleSet.has(id));

  /* Pre-compute optimization silently — reused by CTA label, direct apply, and breakdown modal */
  const previewOptData = React.useMemo(() => {
    if (optimized) return null;
    try {
      const opts = {}, order = {};
      Object.keys(byTech).forEach(id => {
        const sorted = [...byTech[id]].sort((a, b) => a.start - b.start);
        const result = optimizeTechDay(sorted, id);
        opts[id] = result;
        order[id] = result.schedule.slice().sort((a, b) => a.newStart - b.newStart);
      });
      const { milesSaved } = computeOptSavings(byTech, opts);
      const cfg = loadCostSettings();
      const totalMoved = Object.values(opts).reduce((s, r) => s + (r.totalChanged || 0), 0);
      if (totalMoved === 0 && milesSaved < 0.5) return null;
      const dollars = Math.round(milesSaved * cfg.costPerMile +
        Object.values(opts).reduce((s, r) => s + (r.totalChanged || 0) * cfg.laborRate * 0.25, 0));
      return { opts, order, dollars };
    } catch (e) { return null; }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dayTasksKey, optimized]);

  /* Direct optimize — applies immediately without showing modal */
  const handleOptimizeDirect = () => {
    const data = previewOptData || (() => {
      const opts = {}, order = {};
      Object.keys(byTech).forEach(id => {
        const sorted = [...byTech[id]].sort((a, b) => a.start - b.start);
        const result = optimizeTechDay(sorted, id);
        opts[id] = result;
        order[id] = result.schedule.slice().sort((a, b) => a.newStart - b.newStart);
      });
      return { opts, order };
    })();
    const snapshotConflicts = conflicts.slice();
    setPreOptConflictCount(snapshotConflicts.length);
    setOptResults({ ...data.opts, _preOptConflicts: snapshotConflicts });
    setRouteOrder(data.order);
    setOptimized(true);
    setShowOptDetails(false);
    setShowAllConflicts(false);
    setEditedTaskIds(new Set());
    setEditedTaskChanges([]);
  };

  /* View breakdown — shows savings modal using pre-computed data */
  const handleViewBreakdown = () => {
    const data = previewOptData || (() => {
      const opts = {}, order = {};
      Object.keys(byTech).forEach(id => {
        const sorted = [...byTech[id]].sort((a, b) => a.start - b.start);
        const result = optimizeTechDay(sorted, id);
        opts[id] = result;
        order[id] = result.schedule.slice().sort((a, b) => a.newStart - b.newStart);
      });
      return { opts, order };
    })();
    setPendingOptData({ opts: data.opts, order: data.order });
    setShowSavingsModal(true);
  };

  /* Run optimization */
  /* Step 1: run optimizer silently → show savings modal */
  const handleOptimize = () => {
    const opts = {}, order = {};
    Object.keys(byTech).forEach(id => {
      const sorted = [...byTech[id]].sort((a, b) => a.start - b.start);
      const result = optimizeTechDay(sorted, id);
      opts[id] = result;
      order[id] = result.schedule.slice().sort((a, b) => a.newStart - b.newStart);
    });
    setPendingOptData({ opts, order });
    setShowSavingsModal(true);
  };

  /* Step 2: dispatcher approved in modal → apply results */
  const handleApproveOptimize = () => {
    if (!pendingOptData) return;
    const snapshotConflicts = conflicts.slice();
    setPreOptConflictCount(snapshotConflicts.length);
    const enrichedOpts = { ...pendingOptData.opts, _preOptConflicts: snapshotConflicts };
    setOptResults(enrichedOpts);
    setRouteOrder(pendingOptData.order);
    setOptimized(true);
    setShowOptDetails(false);
    setShowAllConflicts(false);
    setEditedTaskIds(new Set());
    setEditedTaskChanges([]);
    setShowSavingsModal(false);
    setPendingOptData(null);
  };

  /* Strip the _preOptConflicts sentinel so all tech-iteration loops stay safe */
  const techOptResults = optResults
    ? Object.fromEntries(Object.entries(optResults).filter(([k]) => k !== '_preOptConflicts'))
    : null;

  const totalMoved = techOptResults
    ? Object.values(techOptResults).reduce((s, r) => s + (r.totalChanged || 0), 0)
    : 0;
  const optConflicts = techOptResults
    ? Object.values(techOptResults).reduce((s, r) => s + (r.conflicts?.length || 0), 0)
    : 0;

  const handleApplySchedule = () => {
    const updates = [];
    if (techOptResults) {
      Object.values(techOptResults).forEach(r =>
        r.schedule.forEach(s => { if (s.changed) updates.push({ id: s.id, newStart: s.newStart, oldStart: s.start }); })
      );
    }
    onApply && onApply(updates);
    onClose();
  };

  const handleSend = () => {
    showToast('Routes sent to all technicians · SMS delivered');
    onClose();
  };

  /* Auto-reset stale optimization; track which tasks changed */
  React.useEffect(() => {
    if (!isMounted.current) {
      isMounted.current = true;
      prevTasksRef.current = dayTasks;
      return;
    }
    const prev = prevTasksRef.current || [];
    const prevMap = Object.fromEntries(prev.map(t => [t.id, t]));
    const changed = new Set();
    const changes = [];
    dayTasks.forEach(t => {
      const p = prevMap[t.id];
      if (p && (p.start !== t.start || p.dur !== t.dur || p.location !== t.location)) {
        changed.add(t.id);
        changes.push({ id: t.id, title: t.title, oldStart: p.start, newStart: t.start });
      }
    });
    if (changed.size > 0) { setEditedTaskIds(changed); setEditedTaskChanges(changes); }
    prevTasksRef.current = dayTasks;
    setOptimized(false);
    setOptResults(null);
    setHasManualEdit(false);
  }, [dayTasksKey]);

  /* Apply minimal fixes for focused conflicts, then send */
  const handleResolveConflicts = () => {
    const focused = conflicts.filter(c => editedTaskIds.has(c.a.id) || editedTaskIds.has(c.b.id));
    const byId = {};
    focused.forEach(c => {
      const s = conflictSuggestion(c);
      if (!byId[s.taskId] || s.newStart > byId[s.taskId].newStart) byId[s.taskId] = s;
    });
    const updates = Object.values(byId).map(s => {
      const task = dayTasks.find(t => t.id === s.taskId);
      return task ? { id: s.taskId, newStart: s.newStart, oldStart: task.start } : null;
    }).filter(Boolean);
    if (updates.length) onApply(updates);
    setEditedTaskIds(new Set());
    setEditedTaskChanges([]);
  };

  /* Apply optimized schedule + send — no confirmation modal */
  const handleApplyAndSend = () => {
    const updates = [];
    if (techOptResults) {
      Object.values(techOptResults).forEach(r =>
        r.schedule.forEach(s => { if (s.changed) updates.push({ id: s.id, newStart: s.newStart, oldStart: s.start }); })
      );
    }
    if (updates.length) onApply && onApply(updates);
    showToast('Routes sent to all technicians ✓');
    onClose();
  };

  return (
    <div style={{
      width: 'clamp(420px, 40vw, 680px)', flexShrink: 0,
      borderLeft: '1px solid var(--color-border)',
      background: '#fff',
      display: 'flex', flexDirection: 'column',
      overflow: 'hidden', minHeight: 0, position: 'relative',
      animation: 'sheet-in 220ms cubic-bezier(0.16,1,0.3,1)',
    }}>

      {/* ── Header ── */}
      <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 28, height: 28, borderRadius: 6, background: '#F0FDF4', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#15803D" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>
            <path d="M19 3v4M21 5h-4"/>
          </svg>
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-fg)', letterSpacing: '-0.01em', display: 'flex', alignItems: 'center', gap: 6 }}>
            Route Optimization
          </div>
          <div style={{ fontSize: 10, color: 'var(--color-fg-subtle)' }}>{dateStr} · {dayTasks.length} stops · {techIds.length} techs</div>
        </div>
        <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-fg-subtle)', padding: 4, borderRadius: 4, display: 'inline-flex' }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
        </button>
      </div>

      {/* ── Mapbox map + filter chips ── */}
      {(() => {
        const hasBody = optimized || editedTaskIds.size > 0;
        return (
          <RoutesMapbox
            techIds={techIds}
            display={display}
            visibleIds={visibleIds}
            allVisible={allVisible}
            toggleTech={toggleTech}
            toggleAll={toggleAll}
            unassigned={unassignedDayTasks}
            flex={hasBody ? '0 0 230px' : '1 1 0'}
          />
        );
      })()}

      {/* ── Scrollable body — only when there's something to show ── */}
      {(optimized || editedTaskIds.size > 0) && (
      <div style={{ flex: '1 1 0', minHeight: 0, overflowY: 'auto', padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: 12 }}>


        {/* ── Post-optimization unified result card ── */}
        {optimized && (() => {
          const resolvedCount = preOptConflictCount != null ? Math.max(0, preOptConflictCount - conflicts.length) : 0;
          const allClear = conflicts.length === 0;
          const nothingChanged = totalMoved === 0 && allClear && resolvedCount === 0;
          const preOptConflicts = optResults?._preOptConflicts || [];
          const hasHistory = !nothingChanged;

          const title = nothingChanged ? 'Already Optimal'
            : allClear ? 'Route Optimized'
            : totalMoved > 0 ? 'Route Optimized'
            : 'Route Optimized';

          const displayResolvedCount = allClear
            ? (preOptConflictCount != null ? preOptConflictCount : resolvedCount)
            : resolvedCount;

          const subtitleParts = [];
          if (totalMoved > 0) subtitleParts.push(`${totalMoved} task${totalMoved !== 1 ? 's' : ''} rescheduled`);
          if (allClear && displayResolvedCount > 0) subtitleParts.push(`${displayResolvedCount} conflict${displayResolvedCount !== 1 ? 's' : ''} resolved`);
          else if (!allClear && resolvedCount > 0) subtitleParts.push(`${resolvedCount} conflict${resolvedCount !== 1 ? 's' : ''} resolved`);
          if (!allClear && conflicts.length > 0) subtitleParts.push(`${conflicts.length} routes optimized`);
          if (nothingChanged) subtitleParts.push('No changes needed');

          const isGreen = true; // always green after optimization runs
          const borderColor   = isGreen ? '#BBF7D0' : '#FDE68A';
          const headerBg      = isGreen ? '#DCFCE7' : '#FEF3C7';
          const titleColor    = isGreen ? '#15803D' : '#92400E';
          const subtitleColor = isGreen ? '#166534' : '#B45309';

          return (
            <div style={{ borderRadius: 8, border: `1px solid ${borderColor}`, overflow: 'hidden' }}>
              {/* Header */}
              <div style={{ padding: '9px 12px', background: headerBg, display: 'flex', alignItems: 'center', gap: 8 }}>
                {allClear || totalMoved > 0 ? (
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#15803D" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><polyline points="20 6 9 17 4 12"/></svg>
                ) : (
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#15803D" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
                    <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
                  </svg>
                )}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: titleColor }}>{title}</div>
                  <div style={{ fontSize: 10, color: subtitleColor, marginTop: 1 }}>{subtitleParts.join(' · ')}</div>
                </div>
                {hasHistory && (
                  <button onClick={() => setShowOptDetails(v => !v)} style={{
                    background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit',
                    fontSize: 11, fontWeight: 600, color: titleColor, padding: '2px 4px',
                    display: 'inline-flex', alignItems: 'center', gap: 4, flexShrink: 0,
                  }}>
                    {showOptDetails ? 'Hide' : 'View history'}
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
                      style={{ transform: showOptDetails ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s' }}>
                      <polyline points="6 9 12 15 18 9"/>
                    </svg>
                  </button>
                )}
              </div>

              {/* History dropdown */}
              {showOptDetails && (
                <div style={{ borderTop: `1px solid ${borderColor}`, overflowY: 'auto', maxHeight: 320 }}>
                  {/* Per-tech route breakdown */}
                  {Object.entries(techOptResults || {}).map(([techId, result]) => {
                    if (!result.schedule?.length) return null;
                    const tech = TECHS.find(t => t.id === techId);
                    const changed = result.schedule.filter(s => s.changed);
                    return (
                      <div key={techId}>
                        <div style={{ padding: '6px 12px', display: 'flex', alignItems: 'center', gap: 6, background: '#DCFCE7', position: 'sticky', top: 0, zIndex: 1 }}>
                          <TechAvatar tech={tech} size={14} />
                          <span style={{ fontSize: 10, fontWeight: 600, color: titleColor, flex: 1 }}>{tech?.name ?? techId}</span>
                          <span style={{ fontSize: 10, color: subtitleColor }}>{result.schedule.length} stop{result.schedule.length !== 1 ? 's' : ''}{changed.length ? ` · ${changed.length} moved` : ''}</span>
                        </div>
                        {result.schedule.map(s => (
                          <div key={s.id} style={{ padding: '5px 12px 5px 28px', display: 'flex', alignItems: 'center', gap: 8, borderTop: `1px solid ${borderColor}` }}>
                            <span style={{ flex: 1, fontSize: 11, color: 'var(--color-fg)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.title}</span>
                            <div style={{ flexShrink: 0, fontSize: 11, display: 'flex', alignItems: 'center', gap: 4 }}>
                              {s.changed ? (
                                <>
                                  <span style={{ color: 'var(--color-fg-subtle)', textDecoration: 'line-through' }}>{fmtTime(s.start)}</span>
                                  <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke={titleColor} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
                                  <span style={{ color: titleColor, fontWeight: 600 }}>{fmtTime(s.newStart)}</span>
                                </>
                              ) : (
                                <span style={{ color: 'var(--color-fg-subtle)' }}>{fmtTime(s.newStart ?? s.start)}</span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  })}
                  {/* Resolved conflicts (allClear) */}
                  {allClear && preOptConflicts.length > 0 && (
                    <div style={{ borderTop: totalMoved > 0 ? `1px solid ${borderColor}` : 'none', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                      {/* sticky header */}
                      <div style={{ padding: '5px 12px', background: '#DCFCE7', display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0, position: 'sticky', top: 0, zIndex: 1 }}>
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#15803D" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                        <span style={{ fontSize: 10, fontWeight: 600, color: '#15803D' }}>{preOptConflicts.length} conflict{preOptConflicts.length !== 1 ? 's' : ''} resolved</span>
                      </div>
                      {/* scrollable rows */}
                      <div style={{ overflowY: 'auto', maxHeight: 260 }}>
                        {preOptConflicts.map((c, i) => (
                          <div key={i} style={{ padding: '6px 12px', borderTop: '1px solid #BBF7D0', display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                            <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="#15803D" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginTop: 2, flexShrink: 0 }}><polyline points="20 6 9 17 4 12"/></svg>
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ fontSize: 11, color: 'var(--color-fg)', fontWeight: 500 }}>
                                {c.type === 'overlap'
                                  ? `"${c.a.title}" & "${c.b.title}" — overlap fixed`
                                  : `"${c.a.title}" → "${c.b.title}" — drive time resolved`}
                              </div>
                              <div style={{ fontSize: 10, color: '#166534', marginTop: 2 }}>
                                {c.tech?.name} · {c.type === 'overlap'
                                  ? `${c.overlapMin}m overlap cleared by rescheduling`
                                  : `${c.shortfallMin}m shortfall resolved`}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })()}

        {/* ── Post-edit status — only after a manual move ── */}
        {!optimized && editedTaskIds.size > 0 && (() => {
          const focused = conflicts.filter(c => editedTaskIds.has(c.a.id) || editedTaskIds.has(c.b.id));
          const firstName = editedTaskChanges[0]?.title ?? '';
          const oldT = editedTaskChanges[0] ? fmtTime(editedTaskChanges[0].oldStart) : '';
          const newT = editedTaskChanges[0] ? fmtTime(editedTaskChanges[0].newStart) : '';
          const extra = editedTaskChanges.length > 1 ? ` +${editedTaskChanges.length - 1} more` : '';

          if (focused.length === 0) {
            /* ── No conflicts — clean success card ── */
            return (
              <div style={{ borderRadius: 8, border: '1px solid #BBF7D0', background: '#F0FDF4', padding: '10px 12px', display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#15803D" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginTop: 1, flexShrink: 0 }}><polyline points="20 6 9 17 4 12"/></svg>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#15803D' }}>
                    "{firstName}{extra}" moved · {oldT} → {newT}
                  </div>
                  <div style={{ fontSize: 11, color: '#166534', marginTop: 2 }}>No conflicts with neighboring tasks</div>
                </div>
              </div>
            );
          }

          /* ── Conflicts found ── */
          return (
            <div style={{ borderRadius: 8, border: '1px solid #FDE68A', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              <div style={{ padding: '7px 10px', background: '#FEF3C7', display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#B45309" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
                  <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
                </svg>
                <span style={{ fontSize: 11, fontWeight: 600, color: '#92400E', flex: 1 }}>
                  {focused.length} conflict{focused.length !== 1 ? 's' : ''} · "{firstName}{extra}" moved {oldT} → {newT}
                </span>
              </div>
              <div style={{ overflowY: 'auto', maxHeight: 260 }}>
                {focused.map((c, i) => <ConflictRow key={i} c={c} suggestion={conflictSuggestion(c)} />)}
              </div>
            </div>
          );
        })()}

      </div>
      )}

      {/* ── Footer ── */}
      <div style={{ padding: '10px 16px', borderTop: '1px solid var(--color-border)', background: 'var(--color-bg-subtle)', display: 'flex', flexDirection: 'column', gap: 6 }}>
        {(() => {
          const focusedConflicts = editedTaskIds.size > 0
            ? conflicts.filter(c => editedTaskIds.has(c.a.id) || editedTaskIds.has(c.b.id))
            : [];

          /* Reusable optimize row: "Save $XX" + "View breakdown" */
          const optimizeRow = (
            <div style={{ display: 'flex', gap: 6 }}>
              <button onClick={handleOptimizeDirect} style={{
                flex: 1, borderRadius: 8, border: 'none',
                background: 'var(--color-brand-600)', color: '#fff',
                padding: '0 14px', height: 34,
                cursor: 'pointer', fontFamily: 'inherit',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                transition: 'background var(--dur-fast)',
              }}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/><path d="M19 3v4M21 5h-4"/></svg>
                <span style={{ fontSize: 12, fontWeight: 600 }}>
                  {previewOptData ? `Save $${previewOptData.dollars} by Optimizing Route` : 'Optimize Full Day Route'}
                </span>
              </button>
              {previewOptData && (
                <button onClick={handleViewBreakdown} style={{
                  flexShrink: 0, height: 34, padding: '0 10px', borderRadius: 8,
                  border: '1px solid var(--color-brand-200)',
                  background: 'var(--color-brand-50)', color: 'var(--color-brand-700)',
                  fontSize: 11, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit',
                  display: 'flex', alignItems: 'center', gap: 4, whiteSpace: 'nowrap',
                }}>
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/></svg>
                  View breakdown
                </button>
              )}
            </div>
          );

          /* Manual edits created conflicts — hide CTA, let user resolve first */
          if (conflicts.length > 0 && !optimized && editedTaskIds.size > 0) return null;

          /* Flow 1 — After optimization → Apply & Send Route to Technician */
          if (optimized) {
            return (
              <button onClick={handleApplyAndSend} style={{
                width: '100%', height: 36, borderRadius: 8, border: 'none',
                background: '#15803D', color: '#fff',
                fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
              }}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>
                {totalMoved > 0 ? 'Apply & Send Route to Technician' : 'Send Route to Technician'}
              </button>
            );
          }

          /* Flow 2 — Manual edit resolved, no conflicts → Update Route to Technician */
          if (editedTaskIds.size > 0 && focusedConflicts.length === 0) {
            return (
              <button onClick={handleApplyAndSend} style={{
                width: '100%', height: 36, borderRadius: 8, border: 'none',
                background: '#15803D', color: '#fff',
                fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
              }}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>
                Update Route to Technician
              </button>
            );
          }

          /* Default — not yet optimized, no edits, no conflicts */
          return optimizeRow;
        })()}
      </div>

      {/* ── Cost Savings Modal ── */}
      {showSavingsModal && pendingOptData && (
        <CostSavingsModal
          byTech={byTech}
          optResults={pendingOptData.opts}
          techCount={Object.keys(byTech).length}
          onApprove={handleApproveOptimize}
          onCancel={() => { setShowSavingsModal(false); setPendingOptData(null); }}
        />
      )}

    </div>
  );
}

function RouteOptStat({ n, label, color }) {
  return (
    <span style={{ fontSize: 11, color: 'var(--color-fg-muted)' }}>
      <span style={{ fontWeight: 700, color }}>{n}</span>
      <span style={{ marginLeft: 4 }}>{label}</span>
    </span>
  );
}

Object.assign(window, { TimePill, UndoToast, CreateTaskModal, FlexConfirmModal, RoutePanel, fmtHM });
