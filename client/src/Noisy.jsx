export default function Noisy({ rows }) {
  if (!rows.length) return <p>No history yet. Closed problems are counted here.</p>;
  return rows.map((r) => (
    <article key={`${r.service}:${r.rule}`} className={r.noisy ? 'noisy' : ''}>
      <div>
        <h2>{r.rule}</h2>
        <p>{r.service}: rang {r.total} {r.total === 1 ? 'time' : 'times'}, stopped by itself {r.selfCleared} {r.selfCleared === 1 ? 'time' : 'times'}</p>
        <p>Advice: {r.advice}</p>
      </div>
      {r.noisy && <strong>Mostly noise</strong>}
    </article>
  ));
}
