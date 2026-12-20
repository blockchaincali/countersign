import React from 'react';
import { money, day, Pill, Evidence } from './ui.jsx';

export default function IssuePanel({ boot }) {
  if (!boot.line) {
    return (
      <div className="issue-panel">
        <div className="muted">Not in an acceptance pack yet.</div>
        <div className="faint" style={{ marginTop: 4 }}>When this work is done, it joins the month's pack in Countersign (project sidebar).</div>
      </div>
    );
  }
  const { line, pack } = boot;
  return (
    <div className="issue-panel stack" style={{ gap: 8 }}>
      <div className="row spread">
        <Pill status={pack.status === 'draft' ? 'draft' : line.status} />
        <span className="serif" style={{ fontWeight: 600 }}>{money(line.amount, pack.currency)}</span>
      </div>
      <div className="faint">{pack.title}{pack.requestKey ? ` · ${pack.requestKey}` : ''}</div>
      {line.decidedAt ? <div className="faint">Client decided {day(line.decidedAt)}</div> : null}
      {line.clientNote ? <div className={`client-note ${line.status === 'accepted' ? 'ok' : ''}`}>“{line.clientNote}”</div> : null}
      {line.disputeIssueKey ? <div className="faint">Follow-up: <span className="mono">{line.disputeIssueKey}</span></div> : null}
      <Evidence evidence={line.evidence} showCriteria={false} />
    </div>
  );
}
