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

Object.assign(window, { TimePill, UndoToast, CreateTaskModal, FlexConfirmModal, fmtHM });
