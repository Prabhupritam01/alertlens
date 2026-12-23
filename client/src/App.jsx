import { useEffect, useState } from 'react';
import { api } from './api.js';
import Problems from './Problems.jsx';
import Noisy from './Noisy.jsx';

const tabs = { incidents: 'Problems right now', noise: 'Noisy alerts' };

export default function App() {
  const [tab, setTab] = useState('incidents');
  const [data, setData] = useState({ tab: null, rows: [] });
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0); // raise to reload

  useEffect(() => {
    let active = true; // ignore replies for a tab we have left
    const load = () => api(`/${tab}`)
      .then((rows) => { if (active) { setData({ tab, rows }); setError(''); } })
      .catch((e) => { if (active) setError(e.message); });
    load();
    const timer = setInterval(load, 3000);
    return () => { active = false; clearInterval(timer); };
  }, [tab, version]);

  async function act(id, action) {
    try {
      await api(`/incidents/${id}/${action}`, { method: 'PATCH' });
      setVersion((v) => v + 1);
    } catch (e) {
      setError(e.message);
    }
  }

  const ready = data.tab === tab;
  return (
    <main>
      <h1>AlertLens</h1>
      <nav>
        {Object.entries(tabs).map(([key, label]) => (
          <button key={key} aria-pressed={tab === key} onClick={() => setTab(key)}>{label}</button>
        ))}
      </nav>
      {error && <p className="error" role="alert">{error}</p>}
      {!ready && !error && <p>Loading…</p>}
      {ready && tab === 'incidents' && <Problems rows={data.rows} onAct={act} />}
      {ready && tab === 'noise' && <Noisy rows={data.rows} />}
    </main>
  );
}
