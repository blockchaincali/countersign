import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { view } from '@forge/bridge';
import './styles.css';
import { call, Spinner } from './ui.jsx';
import Project from './Project.jsx';
import Portal from './Portal.jsx';
import IssuePanel from './IssuePanel.jsx';

function App() {
  const [boot, setBoot] = useState(null);
  const [err, setErr] = useState(null);
  useEffect(() => {
    view.theme && view.theme.enable && view.theme.enable().catch(() => {});
    call('bootstrap').then(setBoot).catch((e) => setErr(e.message));
  }, []);
  if (err) return <div className="shell"><div className="notice err">{err}</div></div>;
  if (!boot) return <div className="shell row" style={{ padding: 20 }}><Spinner /> <span className="muted">Opening Countersign…</span></div>;
  if (boot.mode === 'portal') return <Portal boot={boot} />;
  if (boot.mode === 'issue') return <IssuePanel boot={boot} />;
  return <Project boot={boot} />;
}

createRoot(document.getElementById('root')).render(<App />);
