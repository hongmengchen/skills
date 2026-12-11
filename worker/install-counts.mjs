export function parseCounts(html, names) {
  const allowed = new Set(names);
  const counts = {};
  const links = html.matchAll(/<a\b[^>]*href="\/hongmengchen\/skills\/([a-z0-9-]+)"[^>]*>([\s\S]*?)<\/a>/gi);
  for (const [, name, content] of links) {
    const value = content.match(/<span\b[^>]*class="[^"]*\bfont-mono\b[^"]*"[^>]*>\s*([\d,]+)\s*<\/span>/i)?.[1];
    if (!allowed.has(name) || !value) continue;
    const count = Number(value.replaceAll(',', ''));
    if (Number.isSafeInteger(count)) counts[name] = count;
  }
  return counts;
}

export async function getCounts(names, fetcher = fetch) {
  const results = await Promise.allSettled(names.map(async name => {
    const url = new URL('https://skills.sh/api/search');
    url.searchParams.set('q', name);
    url.searchParams.set('owner', 'hongmengchen');
    const response = await fetcher(url, { signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error(`skills.sh returned ${response.status}`);
    const data = await response.json();
    if (!Array.isArray(data.skills)) throw new Error('Invalid skills.sh response');
    const item = data.skills.find(skill => skill.source?.toLowerCase() === 'hongmengchen/skills' && skill.skillId === name);
    return item && Number.isSafeInteger(item.installs) && item.installs >= 0 ? [name, item.installs] : null;
  }));
  if (results.every(result => result.status === 'rejected')) throw new Error('skills.sh unavailable');
  return Object.fromEntries(results.flatMap(result => result.status === 'fulfilled' && result.value ? [result.value] : []));
}
