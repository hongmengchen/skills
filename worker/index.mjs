import skills from '../src/catalog.json';
import { getCounts, parseCounts } from './install-counts.mjs';

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === '/api/github-stars') {
      if (request.method !== 'GET') return new Response('Method not allowed', { status: 405 });
      const cache = caches.default;
      const key = new Request(`${url.origin}/api/github-stars`);
      const cached = await cache.match(key);
      if (cached) return cached;
      try {
        const res = await fetch('https://api.github.com/repos/hongmengchen/skills', {
          signal: AbortSignal.timeout(5000),
          headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'hmck-skills-catalog' },
        });
        if (!res.ok) throw new Error('GitHub unavailable');
        const data = await res.json();
        if (typeof data?.stargazers_count !== 'number') throw new Error('Invalid GitHub payload');
        const response = Response.json({ stars: data.stargazers_count, fetchedAt: new Date().toISOString() }, {
          headers: { 'Cache-Control': 'public, max-age=600', 'Access-Control-Allow-Origin': '*' },
        });
        ctx.waitUntil(cache.put(key, response.clone()));
        return response;
      } catch {
        return Response.json({ error: 'GitHub stars unavailable' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
      }
    }
    if (url.pathname !== '/api/install-counts') return env.ASSETS.fetch(request);
    if (request.method !== 'GET') return new Response('Method not allowed', { status: 405 });
    const cache = caches.default;
    const key = new Request(`${url.origin}/api/install-counts`);
    const cached = await cache.match(key);
    if (cached) return cached;
    try {
      const names = skills.map(skill => skill.name);
      let counts = {};
      try {
        const page = await fetch('https://skills.sh/hongmengchen/skills', { signal: AbortSignal.timeout(8000) });
        if (!page.ok) throw new Error('skills.sh unavailable');
        if (!page.body) throw new Error('skills.sh response has no body');
        const reader = page.body.getReader();
        const decoder = new TextDecoder();
        let html = '', size = 0;
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          size += value.byteLength;
          if (size > 1_000_000) { await reader.cancel(); throw new Error('skills.sh response too large'); }
          html += decoder.decode(value, { stream: true });
        }
        counts = parseCounts(html + decoder.decode(), names);
      } catch { /* Fall back to the search API. */ }
      if (!Object.keys(counts).length) {
        // shortcut: the search fallback covers 40 skills to stay within free subrequest limits; batch when the catalog grows.
        counts = await getCounts(names.slice(0, 40));
      }
      const response = Response.json({ counts, fetchedAt: new Date().toISOString() }, {
        headers: { 'Cache-Control': 'public, max-age=300', 'Access-Control-Allow-Origin': '*' },
      });
      ctx.waitUntil(cache.put(key, response.clone()));
      return response;
    } catch {
      return Response.json({ error: 'Install counts unavailable' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
    }
  },
};
