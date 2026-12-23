const URL = 'http://localhost:4000/api/alerts';

async function send(service, rule, type = 'fire') {
  const res = await fetch(URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ service, rule, type }),
  });
  if (!res.ok) console.log(res.status, await res.text());
}

// A noisy alert: fires and clears by itself again and again.
for (let i = 0; i < 8; i++) {
  await send('api', 'Memory is high');
  await send('api', 'Memory is high', 'clear');
}
// Real problems that stay open until a person acts.
for (let i = 0; i < 50; i++) await send('payments', 'Server is slow');
for (let i = 0; i < 3; i++) await send('auth', 'Login is failing');
console.log('Sample alerts sent');
