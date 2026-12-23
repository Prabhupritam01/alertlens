export function validateAlert(body) {
  const { service, rule, type = 'fire' } = body ?? {};
  const isText = (v) => typeof v === 'string' && v.trim().length > 0 && v.length <= 100;
  if (!isText(service)) return 'service must be 1 to 100 characters of text';
  if (!isText(rule)) return 'rule must be 1 to 100 characters of text';
  if (!['fire', 'clear'].includes(type)) return 'type must be "fire" or "clear"';
  return null;
}

// Noisy: rang at least 5 times and cleared by itself at least 70% of the time.
export function judge(total, selfCleared) {
  if (total < 5) return { noisy: false, advice: 'Not enough history yet' };
  if (selfCleared / total >= 0.7) {
    return { noisy: true, advice: 'Wait 5 minutes before calling anyone' };
  }
  return { noisy: false, advice: 'Keep this alert as it is' };
}
