import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import Markdown, { defaultUrlTransform } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import mark from './hmck-mark.svg?raw';
import skills from './catalog.json';
import './style.css';

const repo = 'https://github.com/hongmengchen/skills';
const categories = [
  ['all', '全部'], ['git', 'Git'], ['seekgoal', 'SeekGoal'],
  ['naming', '命名'], ['tools', '工具'], ['skills', 'Skills'],
] as const;

function App() {
  const [category, setCategory] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [copied, setCopied] = useState('');
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [hash, setHash] = useState(window.location.hash);
  useEffect(() => {
    const controller = new AbortController();
    const endpoint = location.hostname.endsWith('.github.io') ? 'https://skills.hmck.me/api/install-counts' : '/api/install-counts';
    const refresh = () => {
      if (document.hidden) return;
      fetch(endpoint, { signal: controller.signal, priority: 'low' })
        .then(response => response.ok ? response.json() : null)
        .then(data => { if (data?.counts && typeof data.counts === 'object') setCounts(data.counts); })
        .catch(() => {});
    };
    refresh();
    const timer = window.setInterval(refresh, 300_000);
    return () => { controller.abort(); window.clearInterval(timer); };
  }, []);
  useEffect(() => {
    const update = () => { setHash(window.location.hash); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);
  const detailName = hash.startsWith('#/skills/') ? hash.slice('#/skills/'.length) : '';
  const selected = skills.find(skill => skill.name === detailName);
  const shown = skills.filter(skill => (category === 'all' || skill.category === category) &&
    `${skill.name} ${skill.description}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
  async function copy(name: string) {
    const command = `npx skills add hongmengchen/skills --skill ${name}`;
    try { await navigator.clipboard.writeText(command); setCopied(name); window.setTimeout(() => setCopied(current => current === name ? '' : current), 2000); }
    catch { window.prompt('复制安装命令：', command); }
  }
  return <>
    <a className="skip" href="#main" onClick={event => { event.preventDefault(); document.getElementById('main')?.focus(); }}>跳转到正文</a>
    <header className="site-header"><a className="brand" href="https://hmck.me/" aria-label="鸿蒙初开，返回个人网站"><span aria-hidden="true" dangerouslySetInnerHTML={{ __html: mark }}/></a><nav aria-label="站点导航"><a href="https://hmck.me/">个人网站</a><a href="https://about.hmck.me/">关于</a><a href={repo}>GitHub <span aria-hidden="true">↗</span></a></nav></header>
    <main id="main" className="wrap" tabIndex={-1}>
      {detailName ? selected ? <article className="detail">
        <a className="back" href="#/">← 返回技能目录</a>
        <p className="eyebrow">HONGMENGCHEN / SKILLS</p>
        <h1>{selected.name}</h1>
        <p className="detail-description">{selected.description}</p>
        <p className="hero-note"><a href={`https://skills.sh/hongmengchen/skills/${selected.name}`}>skills.sh 安装量：{counts[selected.name]?.toLocaleString() ?? '暂无数据'} ↗</a></p>
        <div className="detail-actions"><button className="copy" onClick={() => void copy(selected.name)}>{copied === selected.name ? '已复制 ✓' : '复制安装命令'}</button><a href={`${repo}/tree/main/${selected.path}`}>在 GitHub 查看源码 ↗</a></div>
        <div className="detail-file">SKILL.md</div>
        <div className="markdown"><Markdown remarkPlugins={[remarkGfm]} urlTransform={(url, key) => {
          const safe = defaultUrlTransform(url);
          if (!safe || /^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(safe)) return safe;
          if (safe.startsWith('#')) return `${repo}/blob/main/${selected.path}/SKILL.md${safe}`;
          return new URL(safe, `${repo}/${key === 'src' ? 'raw' : 'blob'}/main/${selected.path}/`).href;
        }}>{selected.content}</Markdown></div>
      </article> : <div className="detail"><a className="back" href="#/">← 返回技能目录</a><h1>没有找到该技能</h1><p>这个技能可能已更名或移除。</p></div> : <>
      <section className="hero"><p className="eyebrow">HONGMENGCHEN / SKILLS</p><h1>技能目录</h1><p className="intro">整理可复用的 Agent 技能，让工具与工作流更容易被发现、使用和分享。</p><p className="hero-note">目前收录 <strong>{skills.length}</strong> 个技能，持续更新中。</p></section>
      <section aria-label="技能目录"><div className="toolbar"><div className="filters" role="group" aria-label="筛选技能分类">{categories.map(([value,label]) => <button key={value} className="filter" aria-pressed={category === value} onClick={() => setCategory(value)}>{label}</button>)}</div><label className="search"><span aria-hidden="true">⌕</span><input type="search" placeholder="搜索技能或描述" aria-label="搜索技能或描述" value={query} onChange={event => setQuery(event.target.value)}/></label></div>
        <div className="list-head"><span>全部技能</span><span aria-live="polite">{shown.length} / {skills.length}</span></div><div className="list">{shown.length ? shown.map((skill,index) => <article className="skill" key={skill.name}><span className="number">{String(index + 1).padStart(2, '0')}</span><div className="skill-content"><h2><a href={`#/skills/${skill.name}`}>{skill.name}<span className="arrow" aria-hidden="true"> →</span></a></h2><p className="description">{skill.description}</p><div className="meta"><span>{categories.find(([value]) => value === skill.category)?.[1]}</span><span aria-hidden="true">·</span><a href={`https://skills.sh/hongmengchen/skills/${skill.name}`}>skills.sh 安装量：{counts[skill.name]?.toLocaleString() ?? '暂无数据'}</a></div></div><button className="copy" aria-label={`复制 ${skill.name} 的安装命令`} onClick={() => void copy(skill.name)}>{copied === skill.name ? '已复制 ✓' : '复制安装命令'}</button></article>) : <div className="empty"><p>没有找到匹配的技能。</p><p>试试其他关键词或分类。</p></div>}</div>
      </section>
      <aside className="install"><h2>开始使用</h2><p>使用 skills CLI 安装仓库中的技能。</p><code className="command">npx skills add hongmengchen/skills</code></aside>
      </>}
    </main><footer className="wrap foot"><span>© {new Date().getFullYear()} 鸿蒙初开</span><span><a href="https://hmck.me/">个人网站</a><a href={repo}>查看源码 ↗</a></span></footer>
  </>;
}

createRoot(document.getElementById('root')!).render(<App/>);
