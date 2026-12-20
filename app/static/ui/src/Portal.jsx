import React, { useState } from 'react';
import { call, money, day, Evidence, Pill, Bar, Toast, useToast, Spinner, Certificate, Mark } from './ui.jsx';

function Ring({ t }) {
  const done = t.accepted + t.disputed;
  const p = t.lines ? Math.round((done / t.lines) * 100) : 0;
  return (
    <div className="ring" style={{ background: `conic-gradient(var(--seal) ${p}%, var(--line) 0)` }} aria-label={`${done} of ${t.lines} reviewed`}>
      <div>{done}/{t.lines}</div>
    </div>
  );
}

function Line({ line, currency, canDecide, onDecide, busy }) {
  const [disputing, setDisputing] = useState(false);
  const [note, setNote] = useState(line.status === 'disputed' ? line.clientNote || '' : '');
  const [err, setErr] = useState(null);
  const decided = line.status !== 'pending';

  const accept = async () => { setErr(null); setDisputing(false); try { await onDecide(line.id, line.status === 'accepted' ? 'pending' : 'accepted'); } catch (e) { setErr(e.message); } };
  const dispute = async () => {
    setErr(null);
    if (note.trim().length < 5) { setErr('Tell the agency what is wrong, so they can fix it.'); return; }
    try { await onDecide(line.id, 'disputed', note); setDisputing(false); } catch (e) { setErr(e.message); }
  };

  return (
    <div className={`line ${line.status}`}>
      <div>
        <div className="title">{line.summary}</div>
        <div className="meta">
          {line.deliveredBy ? <span>by {line.deliveredBy}</span> : null}
          {line.doneAt ? <span>delivered {day(line.doneAt)}</span> : null}
          {line.hours ? <span>{line.hours} h</span> : null}
          {decided ? <Pill status={line.status} /> : null}
        </div>
        <Evidence evidence={line.evidence} />
        {line.status === 'disputed' && !disputing ? <div className="client-note"><b>Your note:</b> “{line.clientNote}”</div> : null}
        {disputing ? (
          <div style={{ marginTop: 12 }} className="fade-in">
            <textarea className="input" autoFocus value={note} onChange={(e) => { setNote(e.target.value); setErr(null); }} placeholder="What's missing or wrong? For example: the German email template isn't there yet." />
            <div className="row" style={{ marginTop: 8 }}>
              <button className="btn small no on" onClick={dispute} disabled={busy}>Send dispute</button>
              <button className="btn small ghost" onClick={() => { setDisputing(false); setErr(null); }}>Cancel</button>
            </div>
          </div>
        ) : null}
        {err ? <div className="notice err" style={{ marginTop: 8 }}>{err}</div> : null}
      </div>
      <div className="stack" style={{ justifyItems: 'end', alignContent: 'start', gap: 10 }}>
        <div className="amt">{money(line.amount, currency)}</div>
        {canDecide ? (
          <div className="row" style={{ justifyContent: 'flex-end' }}>
            <button className={`btn small ok ${line.status === 'accepted' ? 'on' : ''}`} onClick={accept} disabled={busy} aria-pressed={line.status === 'accepted'}>✓ Accept</button>
            <button className={`btn small no ${line.status === 'disputed' ? 'on' : ''}`} onClick={() => setDisputing(true)} disabled={busy}>Dispute</button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function ClientPack({ pack, canDecide, onDecide, onSign, busy, preview }) {
  const [name, setName] = useState('');
  const [agree, setAgree] = useState(false);
  const [err, setErr] = useState(null);
  const t = pack.totals;
  const ready = t.pending === 0 && t.lines > 0;

  const sign = async () => {
    setErr(null);
    if (name.trim().length < 2) { setErr('Type your full name to countersign.'); return; }
    if (!agree) { setErr('Tick the box to confirm.'); return; }
    try { await onSign(name.trim()); } catch (e) { setErr(e.message); }
  };

  return (
    <div className="stack">
      <div className="row spread">
        <div className="brand">
          <div className="brand-mark" style={{ width: 32, height: 32 }}><Mark size={18} /></div>
          <div>
            <div className="h2" style={{ fontSize: 19 }}>{pack.agencyName ? `${pack.agencyName} · ` : ''}{pack.period ? pack.period.label : pack.title}</div>
            <div className="faint">{preview ? 'Preview of the client portal' : 'Review each deliverable and its proof, then countersign.'}</div>
          </div>
        </div>
        <div className="row">
          <div style={{ textAlign: 'right' }}>
            <div className="faint">Total</div>
            <div className="serif" style={{ fontSize: 22, fontWeight: 600 }}>{money(t.amount, pack.currency)}</div>
          </div>
          <Ring t={t} />
        </div>
      </div>
      {pack.message ? <div className="notice">{pack.message}</div> : null}
      {pack.seal ? <Certificate seal={{ ...pack.seal, amountAccepted: t.amountAccepted }} title={pack.title} currency={pack.currency} /> : null}
      <div className="lines">
        {pack.lines.map((l) => <Line key={l.id} line={l} currency={pack.currency} canDecide={canDecide && !pack.seal} onDecide={onDecide} busy={busy} />)}
      </div>
      {!pack.seal && canDecide ? (
        <div className={`card ${ready ? 'cert' : 'flat'}`} style={{ transition: 'all .3s' }}>
          <div className="h3">Countersign</div>
          {ready ? (
            <>
              <div className="muted">You accepted {t.accepted} {t.accepted === 1 ? 'deliverable' : 'deliverables'} ({money(t.amountAccepted, pack.currency)}){t.disputed ? ` and disputed ${t.disputed}. The agency gets a work item for each dispute, with your note.` : '.'}</div>
              <div className="grid2" style={{ marginTop: 12 }}>
                <label className="label">Your full name
                  <input className="input" value={name} onChange={(e) => { setName(e.target.value); setErr(null); }} placeholder="Maya Chen" />
                </label>
                <div className="signature" style={{ alignSelf: 'end', minHeight: 40, opacity: name ? 1 : 0.25 }}>{name || 'Your signature'}</div>
              </div>
              <label className="row" style={{ marginTop: 10, gap: 8, fontSize: 13.5 }}>
                <input type="checkbox" checked={agree} onChange={(e) => { setAgree(e.target.checked); setErr(null); }} />
                I confirm these decisions on behalf of my organisation.
              </label>
              <div className="row" style={{ marginTop: 12 }}>
                <button className="btn primary" onClick={sign} disabled={busy}>{busy ? <Spinner /> : null} Countersign</button>
              </div>
            </>
          ) : (
            <div className="muted">Accept or dispute every line to countersign. {t.pending} still waiting.</div>
          )}
          {err ? <div className="notice err" style={{ marginTop: 10 }}>{err}</div> : null}
        </div>
      ) : null}
      {!canDecide && !preview && !pack.seal ? <div className="notice">You can read this pack. Only the client it was sent to can accept, dispute or countersign it.</div> : null}
      {pack.sentAt || pack.sent ? <Bar t={t} /> : null}
    </div>
  );
}

export default function Portal({ boot }) {
  const [pack, setPack] = useState(boot.pack);
  const [busy, setBusy] = useState(false);
  const [msg, toast] = useToast();

  if (!pack) {
    return <div className="portal-shell"><div className="notice">No acceptance pack is attached to this request.</div></div>;
  }

  const onDecide = async (lineId, decision, note) => {
    setBusy(true);
    try {
      const p = await call('decide', { lineId, decision, note });
      setPack(p);
      toast(decision === 'accepted' ? 'Accepted' : decision === 'disputed' ? 'Dispute sent to the agency' : 'Back to waiting');
    } finally { setBusy(false); }
  };
  const onSign = async (signerName) => {
    setBusy(true);
    try {
      const p = await call('countersign', { signerName });
      setPack(p);
      toast('Countersigned. A copy of the summary is on this request.');
    } finally { setBusy(false); }
  };

  return (
    <div className="portal-shell">
      <ClientPack pack={pack} canDecide={boot.canDecide} onDecide={onDecide} onSign={onSign} busy={busy} />
      <Toast msg={msg} />
    </div>
  );
}
