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
    try { await navigator.clipboard.writeText(command); setCopied(name); window.setTimeout(() => setCopied(''), 2000); }
    catch { window.prompt('复制安装命令：', command); }
  }
  return <>
    <header><div className="wrap nav"><a className="brand" href="./"><span className="brand-mark">✳</span>skills<span style={{color:'#777'}}> / catalog</span></a><a className="nav-link" href={repo}>GitHub ↗</a></div></header>
    <main className="wrap">
      <section className="hero"><div><div className="eyebrow">Open source · Agent skills</div><h1>给你的 Agent<br/><span>更多可能。</span></h1><p className="intro">一组适用于多种 harness 的可复用技能，帮助 AI Agent 理解工具、遵循工作流，完成实际工作。</p></div><div className="hero-stat"><strong>{String(skills.length).padStart(2, '0')}</strong><span>SKILLS IN THIS REPOSITORY</span></div></section>
      <section aria-label="技能目录"><div className="toolbar"><div className="filters" role="group" aria-label="筛选技能分类">{categories.map(([value,label]) => <button key={value} className={`filter ${category === value ? 'active' : ''}`} aria-pressed={category === value} onClick={() => setCategory(value)}>{label}</button>)}</div><label className="search"><span aria-hidden="true">⌕</span><input type="search" placeholder="搜索技能或描述..." aria-label="搜索技能或描述" value={query} onChange={event => setQuery(event.target.value)}/></label></div>
        <div className="list-head"><span>技能目录 / SKILL INDEX</span><span aria-live="polite">{shown.length} / {skills.length} SKILLS</span></div><div className="list" aria-live="polite">{shown.length ? shown.map((skill,index) => <article className="skill" key={skill.name}><span className="number">{String(index + 1).padStart(2, '0')}</span><div><h2><a href={`${repo}/tree/main/${skill.path}`}>{skill.name}</a></h2><p className="description">{skill.description}</p><div className="meta"><span className="tag">{categories.find(([value]) => value === skill.category)?.[1]}</span><span className="source">SKILL.md</span></div></div><button className="copy" aria-label={`复制 ${skill.name} 的安装命令`} onClick={() => void copy(skill.name)}>{copied === skill.name ? '已复制 ✓' : '复制安装命令'}</button></article>) : <p className="empty">没有找到匹配的技能。试试其他关键词。</p>}</div>
      </section>
      <aside className="install"><div><h2>准备好开始了？</h2><p>浏览仓库中的全部技能，或使用 skills CLI 安装。</p></div><code className="command">npx skills add hongmengchen/skills</code></aside>
    </main><footer><div className="wrap foot"><span>✳ &nbsp; HONGMENGCHEN / SKILLS</span><span>为更好的 Agent 工作流而构建 &nbsp;·&nbsp; <a href={repo}>查看源码 ↗</a></span></div></footer>
  </>;
}

createRoot(document.getElementById('root')!).render(<App/>);
