import { useState } from 'react';
import { createRoot } from 'react-dom/client';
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
  const shown = skills.filter(skill => (category === 'all' || skill.category === category) &&
    `${skill.name} ${skill.description}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
  async function copy(name: string) {
    const command = `npx skills add hongmengchen/skills --skill ${name}`;
    try { await navigator.clipboard.writeText(command); setCopied(name); window.setTimeout(() => setCopied(current => current === name ? '' : current), 2000); }
    catch { window.prompt('复制安装命令：', command); }
  }
  return <>
    <a className="skip" href="#main">跳转到正文</a>
    <header className="site-header"><a className="brand" href="https://hmck.me/" aria-label="鸿蒙初开，返回个人网站">开</a><nav aria-label="站点导航"><a href="https://hmck.me/">个人网站</a><a href="https://about.hmck.me/">关于</a><a href={repo}>GitHub <span aria-hidden="true">↗</span></a></nav></header>
    <main id="main" className="wrap">
      <section className="hero"><p className="eyebrow">HONGMENGCHEN / SKILLS</p><h1>技能目录</h1><p className="intro">整理可复用的 Agent 技能，让工具与工作流更容易被发现、使用和分享。</p><p className="hero-note">目前收录 <strong>{skills.length}</strong> 个技能，持续更新中。</p></section>
      <section aria-label="技能目录"><div className="toolbar"><div className="filters" role="group" aria-label="筛选技能分类">{categories.map(([value,label]) => <button key={value} className="filter" aria-pressed={category === value} onClick={() => setCategory(value)}>{label}</button>)}</div><label className="search"><span aria-hidden="true">⌕</span><input type="search" placeholder="搜索技能或描述" aria-label="搜索技能或描述" value={query} onChange={event => setQuery(event.target.value)}/></label></div>
        <div className="list-head"><span>全部技能</span><span aria-live="polite">{shown.length} / {skills.length}</span></div><div className="list">{shown.length ? shown.map((skill,index) => <article className="skill" key={skill.name}><span className="number">{String(index + 1).padStart(2, '0')}</span><div className="skill-content"><h2><a href={`${repo}/tree/main/${skill.path}`}>{skill.name}<span className="arrow" aria-hidden="true"> ↗</span></a></h2><p className="description">{skill.description}</p><div className="meta"><span>{categories.find(([value]) => value === skill.category)?.[1]}</span><span aria-hidden="true">·</span><span>SKILL.md</span></div></div><button className="copy" aria-label={`复制 ${skill.name} 的安装命令`} onClick={() => void copy(skill.name)}>{copied === skill.name ? '已复制 ✓' : '复制安装命令'}</button></article>) : <div className="empty"><p>没有找到匹配的技能。</p><p>试试其他关键词或分类。</p></div>}</div>
      </section>
      <aside className="install"><h2>开始使用</h2><p>使用 skills CLI 安装仓库中的技能。</p><code className="command">npx skills add hongmengchen/skills</code></aside>
    </main><footer className="wrap foot"><span>© {new Date().getFullYear()} 鸿蒙初开</span><span><a href="https://hmck.me/">个人网站</a><a href={repo}>查看源码 ↗</a></span></footer>
  </>;
}

createRoot(document.getElementById('root')!).render(<App/>);
