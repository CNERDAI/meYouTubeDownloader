import { randomInt } from 'node:crypto';

export function freshSession(raw) {
  let proxy;
  try { proxy = new URL(raw); } catch { return null; }
  const match = /^(\w+)-(\d{6})$/.exec(proxy.username);
  if (proxy.hostname !== 'p.webshare.io' || !proxy.password || !match) return null;
  const next = 100000 + ((Number(match[2]) - 100000 + randomInt(1, 900000)) % 900000);
  proxy.username = match[1] + '-' + next;
  return proxy.href;
}

export function tunnelFailure(text) {
  return /Tunnel connection failed:\s*50[234]\b/i.test(text);
}

export async function withSessionRecovery(attempt, raw = process.env.YTDLP_PROXY) {
  try {
    return await attempt();
  } catch (error) {
    if (!error.tunnelFailure && !tunnelFailure(error.message)) throw error;
    const proxy = freshSession(raw);
    if (!proxy) throw error;
    console.info('[yt-proxy] Gateway tunnel failed. Retrying once with a fresh Webshare session.');
    return attempt(proxy);
  }
}
