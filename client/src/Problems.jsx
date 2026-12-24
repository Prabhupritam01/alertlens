export default function Problems({ rows, onAct }) {
  if (!rows.length) return <p>No open problems.</p>;
  return rows.map((p) => (
    <article key={p._id}>
      <div>
        <h2>{p.rule}</h2>
        <p>{p.service}: seen {p.count} {p.count === 1 ? 'time' : 'times'}, {p.status === 'new' ? 'new' : 'someone is on it'}</p>
      </div>
      {p.status === 'new'
        ? <button onClick={() => onAct(p._id, 'acknowledge')}>I’m looking at it</button>
        : <button onClick={() => onAct(p._id, 'resolve')}>Fixed</button>}
    </article>
  ));
}
