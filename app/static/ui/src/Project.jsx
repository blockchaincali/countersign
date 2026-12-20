import React, { useEffect, useMemo, useState } from 'react';
import {
  call, money, day, Typewriter, Mark, Evidence, Proof, Pill, Bar, Toast, useToast, Spinner, Certificate,
} from './ui.jsx';
import { ClientPack } from './Portal.jsx';

function strength(ev = []) {
  const k = new Set(ev.map((e) => e.kind));
  return (k.has('pr') || k.has('deploy') || k.has('repo') ? 1 : 0) + (k.has('loom') || k.has('design') || k.has('doc') ? 1 : 0) + (k.has('criteria') ? 1 : 0);
}

function monthOptions() {
  const out = [];
  const d = new Date();
  for (let i = 0; i < 6; i += 1) {
    const x = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - i, 1));
    const v = x.toISOString().slice(0, 7);
    out.push({ v, label: x.toLocaleString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }) });
  }
  return out;
}

function Masthead({ right }) {
  return (
    <div className="mast">
      <div className="brand">
        <div className="brand-mark"><Mark /></div>
        <div>
          <h1>Countersign</h1>
          <div className="typed">
            <Typewriter phrases={[
              'Your client signs off on the work, not the hours.',
              'Every line comes with its proof.',
              'Disputes become work items, in the client\u2019s own words.',
              'Accepted work, ready to invoice.',
            ]} />
          </div>
        </div>
      </div>
      {right}
    </div>
  );
}

function Settings({ settings, onSaved, toast }) {
  const [s, setS] = useState(settings);
  const [busy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true);
    try {
      const next = await call('saveSettings', s);
      onSaved(next);
      toast('Pricing saved');
    } catch (e) { toast(e.message); } finally { setBusy(false); }
  };
  return (
    <div className="card flat fade-in">
      <div className="h3">Pricing and identity</div>
      <div className="grid2">
        <label className="label">Agency name (shown to the client)
          <input className="input" value={s.agencyName || ''} onChange={(e) => setS({ ...s, agencyName: e.target.value })} placeholder="Northwind Studio" />
        </label>
        <label className="label">Pricing
          <select className="input" value={s.mode} onChange={(e) => setS({ ...s, mode: e.target.value })}>
            <option value="time">Logged hours × hourly rate</option>
            <option value="fixed">Fixed fee per deliverable</option>
          </select>
        </label>
        {s.mode === 'fixed' ? (
          <label className="label">Fee per deliverable
            <input className="input" type="number" min="0" value={s.fixedFee} onChange={(e) => setS({ ...s, fixedFee: e.target.value })} />
          </label>
        ) : (
          <label className="label">Hourly rate
            <input className="input" type="number" min="0" value={s.hourlyRate} onChange={(e) => setS({ ...s, hourlyRate: e.target.value })} />
          </label>
        )}
        <label className="label">Currency
          <input className="input" value={s.currency} maxLength={3} onChange={(e) => setS({ ...s, currency: e.target.value.toUpperCase() })} />
        </label>
      </div>
      <div className="row" style={{ marginTop: 12 }}>
        <button className="btn primary small" onClick={save} disabled={busy}>{busy ? <Spinner /> : null} Save</button>
        <span className="faint">Applies to new drafts. Every amount stays editable before you send.</span>
      </div>
    </div>
  );
}

function NewPack({ onCreated, toast, hasPacks }) {
  const months = useMemo(monthOptions, []);
  const [period, setPeriod] = useState(months[0].v);
  const [preview, setPreview] = useState(null);
  const [busy, setBusy] = useState(null);
  const [err, setErr] = useState(null);

  const load = async () => {
    setBusy('preview'); setErr(null);
    try { setPreview(await call('preview', { period })); } catch (e) { setErr(e.message); } finally { setBusy(null); }
  };
  useEffect(() => { load(); }, [period]); // eslint-disable-line react-hooks/exhaustive-deps

  const draft = async () => {
    setBusy('draft'); setErr(null);
    try { const pack = await call('createPack', { period }); toast('Draft ready. Nothing has been sent.'); onCreated(pack); } catch (e) { setErr(e.message); } finally { setBusy(null); }
  };
  const sample = async () => {
    setBusy('sample'); setErr(null);
    try {
      const r = await call('loadSample');
      toast(`Created ${r.created.length} sample deliverables`);
      if (r.notDone.length) setErr(`Created ${r.created.length} sample items, but this project's workflow did not let Countersign move ${r.notDone.join(', ')} to Done. Move them to Done, then refresh.`);
      setPeriod(months[0].v);
      await load();
    } catch (e) { setErr(e.message); } finally { setBusy(null); }
  };

  const issues = preview ? preview.issues : [];
  const weak = issues.filter((i) => !i.evidence.length).length;

  return (
    <div className="card fade-in">
      <div className="row spread">
        <div>
          <div className="h2">{hasPacks ? 'New acceptance pack' : 'Draft your first acceptance pack'}</div>
          <div className="muted">Countersign gathers everything finished in a month, with the proof behind each item.</div>
        </div>
        <select className="input" style={{ width: 200 }} value={period} onChange={(e) => setPeriod(e.target.value)} aria-label="Month">
          {months.map((m) => <option key={m.v} value={m.v}>{m.label}</option>)}
        </select>
      </div>

      <div style={{ marginTop: 16 }}>
        {busy === 'preview' ? (
          <div className="stack"><div className="skeleton" /><div className="skeleton" /><div className="faint">Reading finished work and asking Teamwork Graph for pull requests and deployments…</div></div>
        ) : issues.length ? (
          <div className="stack">
            <div className="row spread">
              <div className="faint">{issues.length} finished work items · {preview.period.label}</div>
              {preview.graph && preview.graph.note ? <div className="faint">{preview.graph.note}</div> : preview.graph && preview.graph.artifacts ? <div className="faint">Teamwork Graph linked {preview.graph.artifacts} development artifacts</div> : null}
            </div>
            {weak ? <div className="notice warn">{weak} of {issues.length} items have no proof linked. Clients dispute those most: link the pull request or record a short Loom before you send.</div> : null}
            <div className="lines">
              {issues.slice(0, 8).map((i) => (
                <div className="line" key={i.key}>
                  <div>
                    <div className="title">{i.summary}</div>
                    <div className="meta"><span className="mono">{i.key}</span><span>{i.assignee ? i.assignee.displayName : 'Unassigned'}</span><span>done {day(i.resolved)}</span></div>
                    <Evidence evidence={i.evidence} showCriteria={false} />
                  </div>
                  <div className="amt"><Proof value={strength(i.evidence)} /><div className="faint" style={{ fontFamily: 'var(--sans)' }}>{Math.round((i.timeSpentSeconds / 3600) * 4) / 4} h</div></div>
                </div>
              ))}
              {issues.length > 8 ? <div className="faint">and {issues.length - 8} more</div> : null}
            </div>
            <div className="row">
              <button className="btn primary" onClick={draft} disabled={!!busy}>{busy === 'draft' ? <Spinner /> : null} Draft the pack</button>
              <span className="faint">A draft is private to your team until you send it.</span>
            </div>
          </div>
        ) : (
          <div className="empty">
            <svg className="art" viewBox="0 0 120 80" fill="none" aria-hidden="true"><rect x="18" y="8" width="70" height="64" rx="8" fill="var(--paper-2)" stroke="var(--line)" /><path d="M30 26h40M30 36h32M30 46h36" stroke="var(--line)" strokeWidth="3" strokeLinecap="round" /><circle cx="88" cy="56" r="16" fill="var(--seal-soft)" stroke="var(--seal)" /><path d="m81 56 5 5 9-10" stroke="var(--seal)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
            <div className="h2" style={{ fontSize: 18 }}>Nothing finished in this month yet</div>
            <p className="muted">Countersign looks for work items moved to a Done status in the chosen month.</p>
            <div className="row" style={{ justifyContent: 'center' }}>
              <button className="btn primary" onClick={sample} disabled={!!busy}>{busy === 'sample' ? <Spinner /> : null} Try it with sample deliverables</button>
            </div>
            <p className="faint" style={{ marginTop: 10 }}>Creates six labelled sample work items (countersign-sample) in this project, with links, criteria and logged time.</p>
          </div>
        )}
        {err ? <div className="notice err" style={{ marginTop: 12 }}>{err}</div> : null}
      </div>
    </div>
  );
}

function SendPanel({ pack, settings, onSent, toast }) {
  const [desks, setDesks] = useState(null);
  const [types, setTypes] = useState([]);
  const [f, setF] = useState({ serviceDeskId: settings.serviceDeskId || '', requestTypeId: settings.requestTypeId || '', clientEmail: settings.clientEmail || '', clientName: settings.clientName || '', message: '' });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const [confirm, setConfirm] = useState(false);

  useEffect(() => { call('serviceDesks').then(setDesks).catch((e) => { setDesks([]); setErr(e.message); }); }, []);
  useEffect(() => {
    if (!f.serviceDeskId) { setTypes([]); return; }
    call('requestTypes', { serviceDeskId: f.serviceDeskId }).then((t) => { setTypes(t); if (!t.find((x) => x.id === f.requestTypeId)) setF((p) => ({ ...p, requestTypeId: t[0] ? t[0].id : '' })); }).catch((e) => setErr(e.message));
  }, [f.serviceDeskId]); // eslint-disable-line react-hooks/exhaustive-deps

  const send = async () => {
    setBusy(true); setErr(null);
    try { const p = await call('sendPack', { packId: pack.id, ...f }); toast(`Sent to ${p.sent.customer.displayName} as ${p.sent.requestKey}`); onSent(p); } catch (e) { setErr(e.message); setConfirm(false); } finally { setBusy(false); }
  };

  return (
    <div className="card fade-in">
      <div className="h3">Send to your client</div>
      <p className="muted" style={{ marginTop: 0 }}>The pack is raised in your client portal on the client's behalf. They review the proof, accept or dispute each line, and countersign. No Jira licence needed.</p>
      {desks && !desks.length ? <div className="notice warn">No Jira Service Management space found on this site. Create one for your clients, then come back.</div> : null}
      <div className="grid2">
        <label className="label">Client portal (service space)
          <select className="input" value={f.serviceDeskId} onChange={(e) => setF({ ...f, serviceDeskId: e.target.value })}>
            <option value="">Choose…</option>
            {(desks || []).map((d) => <option key={d.id} value={d.id}>{d.name} ({d.projectKey})</option>)}
          </select>
        </label>
        <label className="label">Request type
          <select className="input" value={f.requestTypeId} onChange={(e) => setF({ ...f, requestTypeId: e.target.value })} disabled={!types.length}>
            {types.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </label>
        <label className="label">Client email
          <input className="input" type="email" value={f.clientEmail} onChange={(e) => setF({ ...f, clientEmail: e.target.value })} placeholder="maya@client.com" />
        </label>
        <label className="label">Client name
          <input className="input" value={f.clientName} onChange={(e) => setF({ ...f, clientName: e.target.value })} placeholder="Maya Chen" />
        </label>
      </div>
      <label className="label" style={{ marginTop: 12 }}>Note to the client (optional)
        <textarea className="input" value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} placeholder="Here is everything we shipped in December. Each item links to the work itself." />
      </label>
      {err ? <div className="notice err" style={{ marginTop: 12 }}>{err}</div> : null}
      <div className="row" style={{ marginTop: 14 }}>
        {!confirm ? (
          <button className="btn primary" disabled={!f.serviceDeskId || !f.requestTypeId || !f.clientEmail} onClick={() => setConfirm(true)}>Review and send</button>
        ) : (
          <>
            <span className="muted">Send {pack.lines.length} deliverables ({money(pack.totals.amount, pack.currency)}) to {f.clientName || f.clientEmail}? The lines lock once sent.</span>
            <button className="btn primary" onClick={send} disabled={busy}>{busy ? <Spinner /> : null} Yes, send it</button>
            <button className="btn ghost" onClick={() => setConfirm(false)}>Not yet</button>
          </>
        )}
      </div>
    </div>
  );
}

function Timeline({ pack }) {
  const steps = [
    { k: 'Drafted', done: true },
    { k: 'Sent to client', done: !!pack.sent },
    { k: 'Client reviewing', done: !!pack.seal || (pack.totals.accepted + pack.totals.disputed > 0), now: pack.sent && !pack.seal },
    { k: 'Countersigned', done: !!pack.seal },
  ];
  return (
    <div className="timeline">
      {steps.map((s) => <div key={s.k} className={`step ${s.done ? 'done' : ''} ${!s.done && s.now ? 'now' : ''}`}><div className="track" /><div className="lbl">{s.k}</div></div>)}
    </div>
  );
}

function CsvBox({ pack, toast, onChanged }) {
  const [csv, setCsv] = useState(null);
  const [busy, setBusy] = useState(false);
  const run = async (markInvoiced) => {
    setBusy(true);
    try {
      const r = await call('exportCsv', { packId: pack.id, markInvoiced });
      setCsv(r);
      if (markInvoiced) { toast(`${r.marked} lines marked as invoiced`); onChanged(); }
      try {
        const url = URL.createObjectURL(new Blob([r.csv], { type: 'text/csv' }));
        const a = document.createElement('a'); a.href = url; a.download = r.filename; a.click();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
      } catch { /* the box below still shows it */ }
    } catch (e) { toast(e.message); } finally { setBusy(false); }
  };
  return (
    <div className="card flat">
      <div className="row spread">
        <div><div className="h3" style={{ margin: 0 }}>Invoice</div><div className="faint">Accepted lines only, with links to the proof.</div></div>
        <div className="row">
          <button className="btn small" onClick={() => run(false)} disabled={busy || !pack.totals.accepted}>Download CSV</button>
          <button className="btn small primary" onClick={() => run(true)} disabled={busy || !pack.totals.accepted}>{busy ? <Spinner /> : null} Export and mark invoiced</button>
        </div>
      </div>
      {csv ? <textarea className="input mono" readOnly style={{ marginTop: 12, minHeight: 120 }} value={csv.csv} onFocus={(e) => e.target.select()} /> : null}
    </div>
  );
}

function PackView({ packId, settings, onBack, toast, onChange }) {
  const [pack, setPack] = useState(null);
  const [err, setErr] = useState(null);
  const [tab, setTab] = useState('agency');
  const reload = () => call('getPack', { packId }).then(setPack).catch((e) => setErr(e.message));
  useEffect(() => { reload(); }, [packId]); // eslint-disable-line react-hooks/exhaustive-deps

  if (err) return <div className="notice err">{err}</div>;
  if (!pack) return <div className="stack"><div className="skeleton" /><div className="skeleton" /><div className="skeleton" /></div>;

  const isDraft = !pack.sent;
  const t = pack.totals;
  const update = async (lineId, patch) => {
    try { const p = await call('editLine', { packId, lineId, patch }); setPack(p); } catch (e) { toast(e.message); }
  };
  const remove = async (lineId) => {
    try { const p = await call('removeLine', { packId, lineId }); setPack(p); toast('Line removed from the draft'); } catch (e) { toast(e.message); }
  };
  const del = async () => {
    try { await call('deletePack', { packId }); toast('Draft deleted'); onChange(); onBack(); } catch (e) { toast(e.message); }
  };

  return (
    <div className="stack fade-in">
      <div className="row spread">
        <button className="btn ghost small" onClick={onBack}>← All packs</button>
        <div className="tabs" role="tablist">
          <button className={tab === 'agency' ? 'on' : ''} onClick={() => setTab('agency')}>Your view</button>
          <button className={tab === 'client' ? 'on' : ''} onClick={() => setTab('client')}>What the client sees</button>
        </div>
      </div>
      <div className="row spread">
        <div>
          <div className="h2">{pack.title}</div>
          <div className="row faint" style={{ marginTop: 4 }}>
            <Pill status={pack.status} />
            {pack.sent ? <span>Sent {day(pack.sent.at)} to {pack.sent.customer.displayName} as <b className="mono">{pack.sent.requestKey}</b></span> : <span>Draft · only your team can see it</span>}
          </div>
        </div>
        {isDraft ? <button className="btn small danger" onClick={del}>Delete draft</button> : null}
      </div>
      <Timeline pack={pack} />
      <div className="stats">
        <div className="stat"><div className="k">Deliverables</div><div className="v">{t.lines}</div></div>
        <div className="stat"><div className="k">Hours</div><div className="v">{t.hours}</div></div>
        <div className="stat"><div className="k">Total</div><div className="v">{money(t.amount, pack.currency)}</div></div>
        <div className="stat"><div className="k">Accepted</div><div className="v" style={{ color: 'var(--seal)' }}>{money(t.amountAccepted, pack.currency)}</div></div>
        {t.disputed ? <div className="stat"><div className="k">Disputed</div><div className="v" style={{ color: 'var(--red)' }}>{money(t.amountDisputed, pack.currency)}</div></div> : null}
      </div>
      {pack.sent ? <Bar t={t} /> : null}

      {tab === 'client' ? (
        <div className="card paper"><ClientPack pack={{ ...pack, agencyName: pack.agencyName, lines: pack.lines.map((l) => ({ ...l, summary: l.clientSummary, deliveredBy: l.deliveredBy ? l.deliveredBy.displayName : null })) }} canDecide={false} preview /></div>
      ) : (
        <>
          {pack.seal ? <Certificate seal={pack.seal} title={pack.title} currency={pack.currency} /> : null}
          {isDraft && t.weakProof ? <div className="notice warn">{t.weakProof} {t.weakProof === 1 ? 'line has' : 'lines have'} no proof. Link the pull request or a Loom on the work item, then draft again, or edit the wording so the client knows what to check.</div> : null}
          <div className="lines">
            {pack.lines.map((l) => (
              <div key={l.id} className={`line ${l.status}`}>
                <div>
                  {isDraft ? (
                    <input className="edit-inline" defaultValue={l.clientSummary} aria-label={`Client-facing summary for ${l.issueKey}`} onBlur={(e) => e.target.value !== l.clientSummary && update(l.id, { clientSummary: e.target.value })} />
                  ) : <div className="title">{l.clientSummary}</div>}
                  <div className="meta">
                    <span className="mono">{l.issueKey}</span>
                    {l.deliveredBy ? <span>{l.deliveredBy.displayName}</span> : null}
                    {l.doneAt ? <span>done {day(l.doneAt)}</span> : null}
                    <span>{l.hours} h</span>
                    <Proof value={l.proof} />
                    {pack.sent ? <Pill status={l.status} /> : null}
                    {l.invoicedAt ? <span className="pill">Invoiced {day(l.invoicedAt)}</span> : null}
                  </div>
                  <Evidence evidence={l.evidence} />
                  {l.clientNote ? <div className={`client-note ${l.status === 'accepted' ? 'ok' : ''}`}><b>{pack.sent.customer.displayName}:</b> “{l.clientNote}”{l.disputeIssueKey ? <> · follow-up <span className="mono">{l.disputeIssueKey}</span></> : null}</div> : null}
                </div>
                <div className="stack" style={{ justifyItems: 'end', alignContent: 'start' }}>
                  {isDraft ? (
                    <>
                      <input className="input amt-input" type="number" min="0" step="0.01" defaultValue={l.amount} aria-label="Amount" onBlur={(e) => Number(e.target.value) !== l.amount && update(l.id, { amount: e.target.value })} />
                      <button className="btn ghost small" onClick={() => remove(l.id)}>Remove</button>
                    </>
                  ) : <div className="amt">{money(l.amount, pack.currency)}</div>}
                </div>
              </div>
            ))}
          </div>
          {isDraft ? <SendPanel pack={pack} settings={settings} toast={toast} onSent={(p) => { setPack(p); onChange(); }} /> : <CsvBox pack={pack} toast={toast} onChanged={reload} />}
        </>
      )}
    </div>
  );
}

export default function Project({ boot }) {
  const [state, setState] = useState(boot);
  const [open, setOpen] = useState(null);
  const [showSettings, setShowSettings] = useState(false);
  const [msg, toast] = useToast();
  const refresh = () => call('bootstrap').then(setState).catch(() => {});
  const packs = state.packs || [];

  return (
    <div className="shell">
      <Masthead right={<div className="row"><button className="btn small" onClick={() => setShowSettings(!showSettings)}>{showSettings ? 'Close pricing' : 'Pricing'}</button></div>} />
      <div className="stack">
        {showSettings ? <Settings settings={state.settings} toast={toast} onSaved={(s) => setState({ ...state, settings: s })} /> : null}
        {open ? (
          <PackView packId={open} settings={state.settings} onBack={() => { setOpen(null); refresh(); }} toast={toast} onChange={refresh} />
        ) : (
          <>
            <NewPack hasPacks={packs.length > 0} toast={toast} onCreated={(p) => { refresh(); setOpen(p.id); }} />
            {packs.length ? (
              <div>
                <div className="h3">Acceptance packs</div>
                <div className="packs">
                  {packs.map((p) => (
                    <div key={p.id} className="card pack-row fade-in" onClick={() => setOpen(p.id)} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && setOpen(p.id)}>
                      <div className="stack" style={{ gap: 8 }}>
                        <div className="row"><b style={{ fontSize: 15 }}>{p.title}</b><Pill status={p.status} /></div>
                        <div className="faint">{p.totals.lines} deliverables · {p.totals.accepted} accepted · {p.totals.disputed} disputed · {p.totals.pending} waiting{p.sent ? ` · ${p.sent.requestKey}` : ''}</div>
                        {p.sent ? <Bar t={p.totals} /> : null}
                      </div>
                      <div className="amt" style={{ fontFamily: 'var(--serif)', fontSize: 20, fontWeight: 600 }}>{money(p.totals.amount, p.currency)}</div>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </>
        )}
      </div>
      <Toast msg={msg} />
    </div>
  );
}
