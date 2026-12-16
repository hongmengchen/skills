import { lazy, Suspense, useRef, useEffect, useState, type MouseEvent as ReactMouseEvent } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';

import { AmbientArt } from './ambient-art';
import avatarNav from './assets/avatar-nav.webp';
import skills from './search-index.json';
import mark from './hmck-mark.svg?raw';
import './style.css';
import './studio.css';

const loadReader = () => import('./reader');
const Reader = lazy(loadReader);
const recent = skills.filter(item=>item.updated).sort((a,b)=>b.updated.localeCompare(a.updated)).slice(0,3);
const repo = 'https://github.com/hongmengchen/skills';
const THEME_KEY = 'hmck-theme';
const STARS_CACHE_KEY = 'hmck-skills-stars';
const STARS_CACHE_TTL = 600_000;
const categories = [
  ['all', '全部'], ['git', 'Git'], ['seekgoal', 'SeekGoal'],
  ['naming', '命名'], ['tools', '工具'], ['skills', 'Skills'],
] as const;

type ThemeMode = 'system' | 'light' | 'dark';
type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => void) => { ready: Promise<void> };
};

const parseTheme = (value: string | null): ThemeMode =>
  value === 'light' || value === 'dark' ? value : 'system';
const nextTheme = (mode: ThemeMode): ThemeMode =>
  mode === 'system' ? 'light' : mode === 'light' ? 'dark' : 'system';
const resolveDark = (mode: ThemeMode, systemDark: boolean) =>
  mode === 'dark' || (mode === 'system' && systemDark);

function applyThemeToDocument(mode: ThemeMode, systemDark: boolean, suppressTransition: boolean) {
  const root = document.documentElement;
  const dark = resolveDark(mode, systemDark);
  if (suppressTransition) root.dataset.themeSwitching = '';
  root.dataset.theme = mode;
  root.classList.toggle('dark', dark);
  root.style.colorScheme = dark ? 'dark' : 'light';
  const favicon = document.querySelector<HTMLLinkElement>('#site-favicon');
  if (favicon) favicon.href = dark ? '/favicon-light.svg' : '/favicon-ink.svg';
  if (suppressTransition) {
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => { delete root.dataset.themeSwitching; });
    });
  }
}

function runThemeTransition(
  event: ReactMouseEvent<HTMLButtonElement>,
  willChangeAppearance: boolean,
  apply: () => void,
) {
  const doc = document as ViewTransitionDocument;
  if (
    !willChangeAppearance
    || typeof doc.startViewTransition !== 'function'
    || window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    apply();
    return;
  }
  let x = event.clientX;
  let y = event.clientY;
  if (!x && !y) {
    const rect = event.currentTarget.getBoundingClientRect();
    x = rect.left + rect.width / 2;
    y = rect.top + rect.height / 2;
  }
  const endRadius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  const transition = doc.startViewTransition(() => flushSync(apply));
  transition.ready.then(() => {
    document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${endRadius}px at ${x}px ${y}px)`] },
      { duration: 400, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(root)' },
    );
  }).catch(() => {});
}

function ThemeIcon({ mode }: { mode: ThemeMode }) {
  if (mode === 'light') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
      </svg>
    );
  }
  if (mode === 'dark') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect width="20" height="14" x="2" y="3" rx="2" />
      <line x1="8" x2="16" y1="21" y2="21" />
      <line x1="12" x2="12" y1="17" y2="21" />
    </svg>
  );
}

function formatStarCount(count: number): string {
  if (count >= 1000) return `${(count / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  return count.toLocaleString();
}

function GitHubStarButton() {
  const [stars, setStars] = useState<number | null>(() => {
    try {
      const raw = sessionStorage.getItem(STARS_CACHE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as { count?: unknown; at?: unknown };
      if (typeof parsed.count === 'number' && typeof parsed.at === 'number' && Date.now() - parsed.at < STARS_CACHE_TTL) {
        return parsed.count;
      }
    } catch { /* Ignore storage restrictions. */ }
    return null;
  });

  useEffect(() => {
    if (stars !== null) return;
    const controller = new AbortController();
    const isDirectOnly = location.hostname === 'localhost'
      || location.hostname === '127.0.0.1'
      || location.hostname.endsWith('.github.io');

    const save = (count: number) => {
      setStars(count);
      try { sessionStorage.setItem(STARS_CACHE_KEY, JSON.stringify({ count, at: Date.now() })); } catch { /* Ignore */ }
    };

    const fetchDirect = () => fetch('https://api.github.com/repos/hongmengchen/skills', {
      signal: controller.signal,
      headers: { Accept: 'application/vnd.github+json' },
    })
      .then(res => (res.ok ? res.json() : null))
      .then(data => {
        if (typeof data?.stargazers_count === 'number') save(data.stargazers_count);
      })
      .catch(() => {});

    if (isDirectOnly) {
      void fetchDirect();
    } else {
      void fetch('/api/github-stars', { signal: controller.signal })
        .then(res => (res.ok ? res.json() : null))
        .then(data => {
          if (typeof data?.stars === 'number') save(data.stars);
          else return fetchDirect();
        })
        .catch(() => fetchDirect());
    }

    return () => controller.abort();
  }, [stars]);

  const label = stars !== null
    ? `GitHub 仓库（${stars.toLocaleString()} stars）`
    : '在 GitHub 上 Star 本仓库';

  return (
    <a
      className="github-star-btn"
      href={repo}
      target="_blank"
      rel="noreferrer noopener"
      aria-label={label}
      title={label}
    >
      <svg className="github-mark" width="16" height="16" viewBox="0 0 98 96" fill="currentColor" aria-hidden="true">
        <path d="M48.9 0C21.8 0 0 22.1 0 49.2c0 21.2 13.5 38.8 31.7 45.4 2.6 1 5.1-.8 5.1-3.3v-7.7c-1.3.6-3.1 1-4.6 1-6.3 0-10-3.4-12.7-9.8-1.1-2.6-2.2-4.1-4.4-4.4-1.2-.1-1.5-.6-1.5-1.1 0-1.2 1.9-2 3.8-2 2.8 0 5.2 1.7 7.7 5.3 1.9 2.8 3.9 4 6.3 4s3.9-.9 6.1-3.1c1.6-1.6 2.9-3.1 4-4-12.6-1.5-21.5-10.6-21.5-22.4 0-4.8 1.7-10 4.6-13.4-1.2-3.2-1.1-9.9.4-12.6 3.8-.5 9 1.5 12.1 4.3 3.6-1.1 7.5-1.7 12.2-1.7s8.5.6 12 1.6c3-2.7 8.2-4.7 12-4.2 1.3 2.6 1.5 9.3.3 12.5 3.1 3.6 4.7 8.5 4.7 13.5 0 11.8-8.9 20.7-21.7 22.3 3.3 2.1 5.5 6.7 5.5 12v10c0 2.9 2.4 4.5 5.3 3.4C84.4 88 98 70.6 98 49.2 98 22.1 76 0 48.9 0Z" />
      </svg>
      <svg className="github-star-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
      <span className="github-star-label">Star</span>
      {stars !== null && <>
        <span className="github-star-divider" aria-hidden="true" />
        <span className="github-star-count">{formatStarCount(stars)}</span>
      </>}
    </a>
  );
}

function ScrollToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let frame = 0;
    const sync = () => {
      frame = 0;
      const next = window.scrollY > 360;
      setVisible(prev => (prev === next ? prev : next));
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(sync);
    };
    sync();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <button
      type="button"
      className="scroll-top-btn"
      data-visible={visible ? 'true' : 'false'}
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      aria-label="回到顶部"
      title="回到顶部"
      onClick={() => {
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
      }}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m5 12 7-7 7 7" />
        <path d="M12 19V5" />
      </svg>
    </button>
  );
}

const symbols: Record<string,string> = { git: "±", seekgoal: "S", naming: "Aa", tools: ">_", skills: "✦" };
const summaries: Record<string,string> = {
  "hmck":"管理本地终端工具和插件版本。",
  "reference-sources":"查找本机集中存放的开源参考代码。",
  "seekgoal-best-practices":"查阅与维护团队技术栈和开发规范。",
  "seekgoal-deliver":"核对交付条件，跟进开发任务交付。",
  "seekgoal-develop":"把开发计划发布到 SeekGoal。",
  "seekgoal-execute":"派发任务规划、提示词细化与执行。",
  "seekgoal-feedback":"记录客户反馈并补充沟通进展。",
  "seekgoal-knowledge":"管理团队知识、灵感与共享标签。",
  "seekgoal-machine":"安装、注册和维护本机运行环境。",
  "seekgoal-remote-machine":"通过 SSH 诊断和维护远端运行环境。",
  "seekgoal-resource":"查询机器、Harness 与可用开发资源。",
  "seekgoal-task":"创建和维护任务，更新执行进度。",
  "seekgoal-test":"管理测试环境、账号与测试资料。",
  "seekgoal-ui-design":"设计、实现与评审 SeekGoal 界面。",
  "seekgoal-use":"从统一入口找到对应的 SeekGoal 工作流。",
  "seekgoal-worklog":"记录和查询工作日志。",
  "seekgoal-workspace":"维护工作区、版本和参考资料。",
  "skill-publish-index":"通过 skills.sh 临时安装并验证新发布的技能。",
  "argo-token":"为 Argo CD 命令行配置服务器和只读凭据。",
  "git-commit":"根据实际变更和仓库惯例拟写提交信息。",
  "git-merge-deploy":"从提交、验证到合并，跟踪一次完整的上线流程。",
  "git-verify-changes":"按改动范围选择测试，复用已经通过的验证结果。",
  "kube-token":"检查 Kubernetes 凭据的有效期，按需更新。",
  "npm-token":"检查和更新 npm 仓库凭据。",
  "naming-component":"根据组件职责和项目约定选择名字。",
  "naming-file":"根据文件用途和仓库约定选择文件名。",
};

function App() {
  const search = useRef<HTMLInputElement>(null);
  const position = useRef(0);
  const previous = useRef("");
  const [recentOpen, setRecentOpen] = useState(false);
  const [preview, setPreview] = useState("");
  useEffect(() => {
    const old = history.scrollRestoration;
    history.scrollRestoration = "manual";
    function shortcut(e: KeyboardEvent) {
      if (!search.current || e.altKey || e.isComposing) return;
      if ((e.key === "/" && document.activeElement !== search.current) ||
          ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k")) {
        e.preventDefault();
        search.current.focus();
        search.current.select();
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => {
      history.scrollRestoration = old;
      window.removeEventListener("keydown", shortcut);
    };
  }, []);
  const [category, setCategory] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [copied, setCopied] = useState('');
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [countsLoaded, setCountsLoaded] = useState(false);
  const [hash, setHash] = useState(window.location.hash);
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try { return parseTheme(localStorage.getItem(THEME_KEY)); } catch { return 'system'; }
  });
  const [systemDark, setSystemDark] = useState(() =>
    window.matchMedia('(prefers-color-scheme: dark)').matches,
  );

  useEffect(() => {
    applyThemeToDocument(theme, systemDark, false);
  }, [theme, systemDark]);

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onMedia = () => setSystemDark(media.matches);
    const onStorage = (event: StorageEvent) => {
      try { if (event.storageArea && event.storageArea !== localStorage) return; } catch { return; }
      if (event.key === null || event.key === THEME_KEY) {
        setTheme(parseTheme(event.key === null ? null : event.newValue));
      }
    };
    media.addEventListener('change', onMedia);
    window.addEventListener('storage', onStorage);
    return () => {
      media.removeEventListener('change', onMedia);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const endpoint = location.hostname.endsWith('.github.io') ? 'https://skills.hmck.me/api/install-counts' : '/api/install-counts';
    const refresh = () => {
      if (document.hidden) return;
      fetch(endpoint, { signal: controller.signal, priority: 'low' })
        .then(response => response.ok ? response.json() : null)
        .then(data => {
          if (data?.counts && typeof data.counts === 'object') setCounts(data.counts);
          setCountsLoaded(true);
        })
        .catch(() => setCountsLoaded(true));
    };
    refresh();
    const timer = window.setInterval(refresh, 300_000);
    return () => { controller.abort(); window.clearInterval(timer); };
  }, []);

  useEffect(() => {
    const update = () => {
      const nextHash = window.location.hash;
      const doc = document as ViewTransitionDocument;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const detail = nextHash.startsWith("#/skills/");
      if (detail && search.current) {
        position.current = window.scrollY;
        if (document.activeElement?.closest(".picks")) previous.current = "";
      }
      const commit = () => {
        flushSync(() => setHash(nextHash));
        window.scrollTo({ top: detail ? 0 : position.current, behavior: "instant" });
        if (!detail && previous.current) {
          document.getElementById(previous.current)?.focus({ preventScroll: true });
        } else document.getElementById("main")?.focus({ preventScroll: true });
      };
      if (typeof doc.startViewTransition === 'function' && !reduced) {
        doc.startViewTransition(commit);
      } else {
        commit();
      }
    };
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);

  function chooseCategory(value: string) {
    const update = () => {setCategory(value); setPreview("");};
    const doc = document as ViewTransitionDocument;
    if (!doc.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) update();
    else doc.startViewTransition(() => flushSync(update));
  }
  const detailName = hash.startsWith('#/skills/') ? hash.slice('#/skills/'.length) : '';
  const selected = skills.find(skill => skill.name === detailName);
  const shown = skills.filter(skill => (category === 'all' || skill.category === category)
    && `${skill.name} ${skill.description} ${summaries[skill.name] ?? ""}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));

  async function copy(key: string, command: string) {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(key);
      window.setTimeout(() => setCopied(current => current === key ? '' : current), 2000);
    } catch {
      window.prompt('复制安装命令：', command);
    }
  }

  const formatInstallCount = (name: string) =>
    counts[name] != null ? counts[name].toLocaleString() : countsLoaded ? '—' : '…';

  const themeLabels: Record<ThemeMode, string> = { system: '跟随系统', light: '亮色', dark: '暗色' };
  const next = nextTheme(theme);
  const themeLabel = `主题：${themeLabels[theme]}；切换到${themeLabels[next]}`;

  function onThemeClick(event: ReactMouseEvent<HTMLButtonElement>) {
    const currentDark = resolveDark(theme, systemDark);
    const nextDark = resolveDark(next, systemDark);
    try { localStorage.setItem(THEME_KEY, next); } catch { /* Keep in-memory choice. */ }
    runThemeTransition(event, nextDark !== currentDark, () => {
      applyThemeToDocument(next, systemDark, nextDark === currentDark);
      setTheme(next);
    });
  }

  return <>
    <AmbientArt variant={detailName ? 'branches' : 'dots'} />
    <a className="skip" href="#main" onClick={event => { event.preventDefault(); document.getElementById('main')?.focus(); }}>跳转到正文</a>
    <header className="site-header">
      <a className="brand" href="https://hmck.me/" aria-label="鸿蒙初开，返回个人网站"><span aria-hidden="true" dangerouslySetInnerHTML={{ __html: mark }} /></a>
      <div className="header-controls">
        <GitHubStarButton />
        <button
          type="button"
          className="preference-button"
          aria-label={themeLabel}
          title={themeLabel}
          onClick={onThemeClick}
        >
          <ThemeIcon mode={theme} />
        </button>
        <a className="profile-avatar-link" href="https://about.hmck.me/" aria-label="个人简介：鸿蒙初开" title="个人简介">
          <img src={avatarNav} width="32" height="32" alt="" decoding="async" />
        </a>
      </div>
    </header>
    <main id="main" className="wrap" tabIndex={-1}>
      {detailName ? selected ? <article className="detail slide-enter-content">
        <a className="back" href="#/">← 返回技能目录</a>
        <p className="eyebrow">HMCK / SKILLS</p>
        <h1>{selected.name}</h1>
        <p className="detail-description">{selected.description}</p>
        <p className="hero-note">
          <a href={`https://skills.sh/hongmengchen/skills/${selected.name}`}>
            skills.sh 安装量：<span className="install-count">{formatInstallCount(selected.name)}</span> ↗
          </a>
        </p>
        <div className="detail-actions">
          <button
            type="button"
            className="copy"
            data-copied={copied === selected.name ? 'true' : undefined}
            onClick={() => void copy(selected.name, `npx skills add hongmengchen/skills --skill ${selected.name}`)}
          >
            {copied === selected.name ? '已复制 ✓' : '复制安装命令'}
          </button>
          <a href={`${repo}/tree/main/${selected.path}`}>在 GitHub 查看源码 ↗</a>
        </div>
        <div className="detail-file">SKILL.md</div>
        <div className="markdown">
          <Suspense fallback={<p role="status">正在读取使用说明…</p>}>
            <Reader key={selected.name} name={selected.name} repo={repo} />
          </Suspense>
        </div>
      </article> : <div className="detail slide-enter-content"><a className="back" href="#/">← 返回技能目录</a><h1>没有找到该技能</h1><p>这个技能可能已更名或移除。</p></div> : <>
      <section className="hero slide-enter-content">
        <p className="eyebrow">HMCK / SKILLS</p>
        <h1>技能目录</h1>
        <p className="intro">从提交代码到部署上线，挑一个技能交给你的 Agent。</p>

      </section>
      <section aria-label="技能目录">
        <div className="toolbar">
          <div className="filters" role="group" aria-label="筛选技能分类">
            {categories.map(([value, label]) => (
              <button key={value} type="button" className="filter" aria-pressed={category === value} onClick={() => chooseCategory(value)}>{label}</button>
            ))}
          </div>
          <label className="search">
            <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
            <input ref={search} onKeyDown={e=>{
              if (e.nativeEvent.isComposing) return;
              if (e.key==="Enter" || e.key==="ArrowDown") {
                const first=document.querySelector<HTMLAnchorElement>(".skill h2 a");
                if(e.key==="Enter") first?.click(); else first?.focus();
              }
            }} type="search" placeholder="搜索技能或描述" aria-label="搜索技能或描述" value={query} onChange={event => {setQuery(event.target.value); setPreview("");}} />
            <kbd>/</kbd>
          </label>
        </div>
        {!query && category==="all" && <div className="picks">
          <span>精选</span>
          {["git-merge-deploy","reference-sources","git-commit"].map(name=><a key={name} href={"#/skills/"+name}>{name}</a>)}
          {recent.length>0 && <details open={recentOpen} onToggle={event=>setRecentOpen(event.currentTarget.open)}><summary>最近更新</summary>{recent.map(item=><a key={item.name} href={"#/skills/"+item.name}>{item.name} · {item.updated}</a>)}</details>}
        </div>}
        <div className="list-head"><span>{query.trim() ? "搜索结果" : category==="all" ? "全部技能" : categories.find(([id])=>id===category)?.[1]}</span><span aria-live="polite">{shown.length} / {skills.length}</span></div>
        <div className="list">
          {shown.length ? shown.map((skill) => (
            <article className="skill" style={{viewTransitionName: "row-"+skill.name} as React.CSSProperties} key={skill.name}>
              <span className="number" aria-hidden="true">{symbols[skill.category]}</span>
              <div className="skill-content">
                <h2><a onPointerEnter={()=>void loadReader().catch(()=>{})} id={"row-"+skill.name} onClick={e=>{previous.current=e.currentTarget.id;}} href={`#/skills/${skill.name}`}>{skill.name}<span className="arrow" aria-hidden="true"> →</span></a></h2>
                <p className="description">{summaries[skill.name] ?? skill.description.split(/(?<=[。！？])/)[0]}</p>
                <div className="meta">
                  <button type="button" aria-expanded={preview===skill.name} onClick={()=>setPreview(preview===skill.name?"":skill.name)}>{preview===skill.name?"收起 −":"快速预览 +"}</button>
                  <span>{categories.find(([value]) => value === skill.category)?.[1]}</span>
                  <span aria-hidden="true">·</span>
                  <a href={`https://skills.sh/hongmengchen/skills/${skill.name}`}>
                    skills.sh 安装量：<span className="install-count">{formatInstallCount(skill.name)}</span>
                  </a>
                </div>
                {preview===skill.name && <div className="quick">
                  {skill.description}
                  <code>npx skills add hongmengchen/skills --skill {skill.name}</code>
                  <a href={`#/skills/${skill.name}`} onClick={()=>{previous.current="row-"+skill.name;}}>查看完整用法 →</a>
                </div>}
              </div>
              <button
                type="button"
                className="copy"
                data-copied={copied === skill.name ? 'true' : undefined}
                aria-label={`复制 ${skill.name} 的安装命令`}
                onClick={() => void copy(skill.name, `npx skills add hongmengchen/skills --skill ${skill.name}`)}
              >
                {copied === skill.name ? '已复制 ✓' : '复制安装命令'}
              </button>
            </article>
          )) : (
            <div className="empty">
              <p>没有找到匹配的技能。</p>
              <p>试试其他关键词或分类。</p>
              {(category !== 'all' || query.trim() !== '') && (
                <button
                  type="button"
                  className="reset-btn"
                  onClick={() => { setCategory('all'); setQuery(''); }}
                >
                  重置筛选
                </button>
              )}
            </div>
          )}
        </div>
      </section>
      <aside className="install">
        <h2>开始使用</h2>
        <p>使用 skills CLI 安装仓库中的技能。</p>
        <div className="install-box">
          <code className="command">npx skills add hongmengchen/skills</code>
          <button
            type="button"
            className="install-copy"
            data-copied={copied === '__all__' ? 'true' : undefined}
            aria-label="复制全部技能安装命令"
            onClick={() => void copy('__all__', 'npx skills add hongmengchen/skills')}
          >
            {copied === '__all__' ? '已复制 ✓' : '复制'}
          </button>
        </div>
      </aside>
      </>}
    </main>
    <footer className="wrap foot">
      <span>© {new Date().getFullYear()} 鸿蒙初开</span>
      <span><a href="https://hmck.me/">个人网站</a><a href={repo}>查看源码 ↗</a></span>
    </footer>
    <ScrollToTop />
  </>;
}

createRoot(document.getElementById('root')!).render(<App />);
