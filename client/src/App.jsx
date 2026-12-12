import { useEffect, useState } from 'react';

const STATUSES = ['Open', 'Investigating', 'Resolved'];
const EMPTY = { title: '', service: '', severity: 'SEV3' };

async function api(path = '', method = 'GET', body) {
  const res = await fetch(`/api/incidents${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Cannot reach the server');
  return data;
}

// Mean time to resolve, in minutes, over resolved incidents.
function mttr(items) {
  const done = items.filter((i) => i.resolvedAt);
  if (!done.length) return 'no data';
  const total = done.reduce((sum, i) => sum + (new Date(i.resolvedAt) - new Date(i.createdAt)), 0);
  return `${Math.round(total / done.length / 60000)} min`;
}

export default function App() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [filter, setFilter] = useState('All');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  async function run(action) {
    try { setError(''); await action(); } catch (e) { setError(e.message); }
  }
  const replace = (next) => setItems((list) => list.map((i) => (i._id === next._id ? next : i)));

  useEffect(() => {
    run(async () => setItems(await api())).finally(() => setLoading(false));
  }, []);

  const add = (e) => {
    e.preventDefault();
    run(async () => {
      const created = await api('', 'POST', form);
      setItems((list) => [created, ...list]);
      setForm(EMPTY);
    });
  };
  const addNote = (e, id) => {
    e.preventDefault();
    const el = e.target;
    run(async () => {
      replace(await api(`/${id}/notes`, 'POST', { note: el.note.value }));
      el.reset();
    });
  };
  const setStatus = (id, status) => run(async () => replace(await api(`/${id}/status`, 'PATCH', { status })));
  const remove = (id) => run(async () => {
    await api(`/${id}`, 'DELETE');
    setItems((list) => list.filter((i) => i._id !== id));
  });

  const field = (name) => ({ value: form[name], onChange: (e) => setForm({ ...form, [name]: e.target.value }) });
  const shown = filter === 'All' ? items : items.filter((i) => i.status === filter);

  return (
    <main>
      <h1>IncidentDesk</h1>
      <p>{items.filter((i) => i.status !== 'Resolved').length} active incidents. Mean time to resolve: {mttr(items)}.</p>

      <form onSubmit={add}>
        <input aria-label="Title" placeholder="What is broken?" required maxLength="120" {...field('title')} />
        <input aria-label="Service" placeholder="Service" required maxLength="60" {...field('service')} />
        <select aria-label="Severity" {...field('severity')}><option>SEV1</option><option>SEV2</option><option>SEV3</option></select>
        <button>Open incident</button>
      </form>

      {error && <p role="alert" className="error">{error}</p>}

      <nav>
        {['All', ...STATUSES].map((s) => (
          <button key={s} aria-pressed={filter === s} onClick={() => setFilter(s)}>{s}</button>
        ))}
      </nav>

      {loading ? <p>Loading…</p> : shown.length === 0 ? <p>No incidents here.</p> : (
        <ul>
          {shown.map((i) => (
            <li key={i._id} className={i.severity}>
              <div>
                <strong>{i.severity}: {i.title}</strong>
                <span>{i.service}</span>
              </div>
              <select aria-label={`Status of ${i.title}`} value={i.status} onChange={(e) => setStatus(i._id, e.target.value)}>
                {STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
              <button onClick={() => remove(i._id)}>Delete</button>
              <details>
                <summary>Timeline ({i.timeline.length})</summary>
                {i.timeline.map((t) => <p key={t._id}>{new Date(t.at).toLocaleString()}: {t.note}</p>)}
                <form onSubmit={(e) => addNote(e, i._id)}>
                  <input name="note" aria-label="Note" placeholder="Add an update" required maxLength="300" />
                  <button>Add note</button>
                </form>
              </details>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
