import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getCounts, parseCounts } from '../worker/install-counts.mjs';

test('extracts repository page counts while ignoring unrelated links', () => {
  const html = '<a href="/hongmengchen/skills/git-commit"><h3>git-commit</h3><span class="font-mono text-sm">2</span></a><a href="/other/skills/git-commit"><span class="font-mono">9</span></a>';
  assert.deepEqual(parseCounts(html, ['git-commit', 'absent']), { 'git-commit': 2 });
});

test('matches the exact repository and skill, preserving zero and missing values', async () => {
  const fetcher = async url => {
    const query = new URL(url).searchParams.get('q');
    const skills = query === 'alpha' ? [
      { source: 'another/skills', skillId: 'alpha', installs: 99 },
      { source: 'hongmengchen/skills', skillId: 'alpha', installs: 0 },
      { source: 'hongmengchen/skills', skillId: 'alpha-extra', installs: 8 },
    ] : [];
    return Response.json({ skills });
  };
  assert.deepEqual(await getCounts(['alpha', 'missing'], fetcher), { alpha: 0 });
});

test('partial upstream failures do not turn missing data into zero', async () => {
  const fetcher = async url => {
    if (new URL(url).searchParams.get('q') === 'broken') throw new Error('offline');
    return Response.json({ skills: [{ source: 'hongmengchen/skills', skillId: 'working', installs: 4 }] });
  };
  assert.deepEqual(await getCounts(['working', 'broken'], fetcher), { working: 4 });
});

test('returns an error when all upstream queries fail', async () => {
  await assert.rejects(getCounts(['a', 'b'], async () => { throw new Error('offline'); }));
});
