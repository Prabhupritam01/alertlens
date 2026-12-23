export async function api(path, options) {
  const res = await fetch(`/api${path}`, options);
  const data = await res.json().catch(() => null);
  if (!res.ok || !data) throw new Error(data?.error ?? 'Cannot reach the server');
  return data;
}
