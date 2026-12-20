import React, { useEffect, useState } from 'react';
import { invoke, router } from '@forge/bridge';

export async function call(name, payload = {}) {
  const res = await invoke(name, payload);
  if (!res || !res.ok) throw new Error((res && res.error) || 'Something went wrong.');
  return res.data;
}

export const money = (n, cur = 'USD') => {
  try {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: cur || 'USD', maximumFractionDigits: 2 }).format(Number(n) || 0);
  } catch {
    return `${cur} ${(Number(n) || 0).toFixed(2)}`;
  }
};
export const day = (iso) => (iso ? new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '');

export function openUrl(url) {
  if (!url) return;
  router.open(url).catch(() => {});
}

export function Typewriter({ phrases, speed = 38, pause = 2200 }) {
  const [i, setI] = useState(0);
  const [n, setN] = useState(0);
  const [del, setDel] = useState(false);
  useEffect(() => {
    const full = phrases[i % phrases.length];
    const t = setTimeout(() => {
      if (!del && n < full.length) setN(n + 1);
      else if (!del && n === full.length) setDel(true);
      else if (del && n > 0) setN(n - 1);
      else { setDel(false); setI(i + 1); }
    }, !del && n === full.length ? pause : del ? speed / 2 : speed);
    return () => clearTimeout(t);
  }, [n, del, i, phrases, speed, pause]);
  return <span>{phrases[i % phrases.length].slice(0, n)}<span className="caret" /></span>;
}

export function Mark({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5.5 15.5c1.6-3.6 3.1-5.4 4.4-5.4 1.5 0 .2 4.4 1.7 4.4 1 0 1.8-2.6 3-2.6.8 0 .9 1.4 1.9 1.4" stroke="#F4EFE3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5 18.5h13" stroke="#F4EFE3" strokeOpacity=".55" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

const ICONS = {
  pr: <path d="M6 4v10M6 14a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm0-10a2 2 0 1 0 0-.01M18 18a2 2 0 1 0 0-.01M18 16V9a3 3 0 0 0-3-3h-3m0 0 2-2m-2 2 2 2" />,
  deploy: <path d="M12 3c3 2 5 5 5 9l-2 3H9l-2-3c0-4 2-7 5-9Zm0 6v.01M9 15l-2 4 3-1m5-3 2 4-3-1" />,
  loom: <path d="M12 3v4m0 10v4M3 12h4m10 0h4M5.6 5.6l2.9 2.9m7 7 2.9 2.9m0-12.8-2.9 2.9m-7 7-2.9 2.9" />,
  doc: <path d="M7 3h7l4 4v14H7zM14 3v4h4M9.5 12h6m-6 3.5h6" />,
  design: <path d="M12 3a9 9 0 1 0 0 18c1 0 1.5-.8 1.5-1.6 0-1.4-1.2-1.6-1.2-2.9 0-1 .8-1.5 1.8-1.5H17a4 4 0 0 0 4-4c0-4.4-4-8-9-8ZM7.5 11.5v.01M10 7.5v.01M15 7.5v.01" />,
  repo: <path d="M6 4h11a1 1 0 0 1 1 1v13H7a2 2 0 0 0-2 2V5a1 1 0 0 1 1-1Zm-1 16a2 2 0 0 1 2-2h11v3H7a2 2 0 0 1-2-1Z" />,
  criteria: <path d="M9 11.5 11.5 14 16 9M5 4h14v16H5z" />,
  link: <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1m2 3.4a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />,
};

export function KindIcon({ kind, size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ color: 'var(--seal)' }}>
      {ICONS[kind] || ICONS.link}
    </svg>
  );
}

export function Evidence({ evidence = [], showCriteria = true }) {
  if (!evidence.length) return <div className="chips"><span className="chip static"><KindIcon kind="link" /><span className="muted">No proof linked</span></span></div>;
  const crit = evidence.find((e) => e.kind === 'criteria');
  return (
    <>
      <div className="chips">
        {evidence.map((e, i) => (
          <button key={i} type="button" className={`chip ${e.url ? '' : 'static'}`} onClick={() => openUrl(e.url)} title={e.url || e.title}>
            <KindIcon kind={e.kind} />
            <span>{e.title}</span>
          </button>
        ))}
      </div>
      {showCriteria && crit && crit.items && crit.items.length ? (
        <ul className="criteria">
          {crit.items.map((c, i) => (
            <li key={i}>
              <span aria-hidden="true">{c.done === true ? '☑' : c.done === false ? '☐' : '•'}</span>
              <span>{c.text}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </>
  );
}

export function Proof({ value = 0 }) {
  return (
    <span className={`proof ${value ? '' : 'zero'}`} title={['No proof yet: a client is more likely to dispute this', 'Some proof', 'Good proof', 'Strong proof'][value]}>
      {[0, 1, 2].map((i) => <i key={i} className={i < value ? 'on' : ''} />)}
    </span>
  );
}

export const STATUS_LABEL = { draft: 'Draft', sent: 'With client', partial: 'Client reviewing', countersigned: 'Countersigned', accepted: 'Accepted', disputed: 'Disputed', pending: 'Waiting' };

export function Pill({ status }) {
  return <span className={`pill ${status}`}><span className="dot" />{STATUS_LABEL[status] || status}</span>;
}

export function Bar({ t }) {
  const n = t.lines || 1;
  return (
    <div className="bar" aria-label={`${t.accepted} accepted, ${t.disputed} disputed, ${t.pending} waiting`}>
      <span className="a" style={{ width: `${(t.accepted / n) * 100}%` }} />
      <span className="d" style={{ width: `${(t.disputed / n) * 100}%` }} />
    </div>
  );
}

export function Toast({ msg }) {
  if (!msg) return null;
  return <div className="toast"><div>{msg}</div></div>;
}

export function useToast() {
  const [msg, setMsg] = useState(null);
  useEffect(() => {
    if (!msg) return undefined;
    const t = setTimeout(() => setMsg(null), 2600);
    return () => clearTimeout(t);
  }, [msg]);
  return [msg, setMsg];
}

export function Spinner() {
  return <span className="spinner" aria-label="Working" />;
}

export function Certificate({ seal, title, currency }) {
  return (
    <div className="card cert fade-in">
      <div className="stamp"><div>COUNTER<br />SIGNED</div></div>
      <div className="h3">Signed acceptance</div>
      <div className="signature">{seal.signerName}</div>
      <div className="muted" style={{ marginTop: 6 }}>countersigned {title} on {day(seal.at)}</div>
      {seal.amountAccepted !== undefined ? <div style={{ marginTop: 6 }}>Accepted {money(seal.amountAccepted, currency)}</div> : null}
      <div className="faint mono" style={{ marginTop: 10 }}>Fingerprint {seal.fingerprint}</div>
    </div>
  );
}
