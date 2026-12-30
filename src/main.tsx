import { lazy, Suspense, useCallback, useEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';

import avatarNav from './assets/avatar-nav.webp';
import skills from './search-index.json';
import mark from './hmck-mark.svg?raw';
import {
  CategoryDropdown,
  CopyToast,
  EASE_IN,
  EASE_OUT_STRONG,
  ReadingProgress,
  RevealCount,
  SkillOutline,
  SlideNumber,
  SPRING_SNAPPY,
  type HeadingItem,
} from './motion-ui';
import './style.css';
import './studio.css';

const loadReader = () => import('./reader');
const Reader = lazy(loadReader);
const recent = skills.filter(item => item.updated).sort((a, b) => b.updated.localeCompare(a.updated)).slice(0, 3);
const repo = 'https://github.com/hongmengchen/skills';
const THEME_KEY = 'hmck-theme';
const STARS_CACHE_KEY = 'hmck-skills-stars';
const STARS_CACHE_TTL = 600_000;
const categories = [
  ['all', '全部分类'], ['git', 'Git'],
  ['naming', '命名'], ['tools', '工具'], ['skills', '技能发布'],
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
      { duration: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(root)' },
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
        <RevealCount text={formatStarCount(stars)} className="github-star-count" />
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
    <AnimatePresence>
      {visible && (
        <motion.button
          key="scroll-top"
          type="button"
          className="scroll-top-btn"
          aria-label="回到顶部"
          title="回到顶部"
          initial={{ opacity: 0, y: 12, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.92, transition: { duration: 0.14, ease: EASE_IN } }}
          transition={SPRING_SNAPPY}
          whileTap={{ scale: 0.94 }}
          onClick={() => {
            const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m5 12 7-7 7 7" />
            <path d="M12 19V5" />
          </svg>
        </motion.button>
      )}
    </AnimatePresence>
  );
}

const featured = ['git-merge-deploy', 'reference-sources', 'harness-terminal-use'];
const collections = [['all', '全部'], ['featured', '精选'], ['recent', '最近更新']] as const;
type Collection = typeof collections[number][0];

const labels: Record<string, [string, string]> = {
  'argo-token-use': ['配置 Argo CD', '为 argocd CLI 配置服务器地址与只读凭据。'],
  'ci-naming-gitlab': ['命名 GitLab CI', '规划 stage 划分与 job 命名，避开保留字并检查重命名影响。'],
  'ci-shift-left-local': ['CI 检查左移', '将高频静态检查、契约校验与关联单测前移到本地快测分层体系。'],
  'git-branch-manager-use': ['管理分支与同步', '多仓库分支审查、工作树变更与定时快进同步。'],
  'git-cleanup': ['清理分支', '检查已合并的分支和可清理的工作树。'],
  'git-commit': ['编写提交信息', '按仓库惯例概括代码改动，完成提交。'],
  'git-merge-deploy': ['合并与上线', '检查改动，跟踪合并请求、流水线和部署结果。'],
  'git-verify-changes': ['验证代码改动', '根据改动范围选择测试，复用已通过的验证结果。'],
  'harness-sessions-use': ['浏览本地会话', '只读搜索并阅读 Codex、Claude Code 与 Antigravity 会话。'],
  'harness-terminal-use': ['管理命令行工具', '查看本地工具和插件版本，按需安装、升级与多端同步。'],
  'kube-token-use': ['更新 Kubernetes 凭据', '检查集群凭据有效期，从 Vault 免密换新并回写 kubeconfig。'],
  'naming-component': ['给组件命名', '结合组件职责和项目约定，为组件、属性和 Hook 取名。'],
  'naming-file': ['给文件命名', '根据文件用途和仓库约定选择文件名。'],
  'npm-token-use': ['更新 npm 凭据', '诊断私有源路由，检查、轮换并自动更新 .npmrc 令牌。'],
  'reference-sources': ['查阅参考源码', '在本机的开源项目中查找可借鉴的实现。'],
  'refresh-design': ['设计刷新与轮询', '统一页面刷新、接口轮询、实时更新与数据同步机制，保持界面稳定。'],
  'route-design': ['设计页面路由', '规划页面地址和导航层级，检查现有路由的组织方式。'],
  'skill-publish-index': ['验证技能收录', '在临时目录安装已发布的技能，触发并检查 skills.sh 收录。'],
  'skill-stats-use': ['分析技能统计', '统计技能使用排行、诊断技能库异常并做本地安全审计。'],
  'time-format': ['统一时间规范', '统一日期、时间的展示格式、视觉样式和编辑交互。'],
  'web-update-on-idle': ['新版提示与空闲刷新', '为已打开的网页设计发版后的新版提示与空闲自动刷新，保护用户工作。'],
};

const syncedSkills = new Set([
  'argo-token-use',
  'git-branch-manager-use',
  'harness-sessions-use',
  'harness-terminal-use',
  'kube-token-use',
  'npm-token-use',
  'skill-stats-use',
]);

function Chevron() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>;
}

function InstallButton({ name, copied, onCopy }: {
  name: string;
  copied: boolean;
  onCopy: (key: string, command: string) => Promise<void>;
}) {
  return (
    <motion.button
      type="button"
      className="copy"
      data-copied={copied || undefined}
      whileTap={{ scale: 0.96 }}
      aria-label={copied ? `已复制 ${name} 的安装命令` : `复制 ${name} 的安装命令`}
      onClick={() => void onCopy(name, installCommand(name))}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={copied ? 'copied' : 'idle'}
          className="copy-inner"
          initial={{ opacity: 0, y: 3, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -3, scale: 0.96 }}
          transition={{ duration: 0.14, ease: EASE_OUT_STRONG }}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {copied ? (
              <motion.path
                d="m4 12 5 5L20 6"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.22, ease: EASE_OUT_STRONG }}
              />
            ) : (
              <>
                <rect x="8" y="8" width="12" height="13" rx="2" />
                <path d="M15 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v10a1 1 0 0 0 1 1h1" />
              </>
            )}
          </svg>
          <span>{copied ? '已复制' : '复制安装命令'}</span>
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}

const installCommand = (name: string) => `npx skills add hongmengchen/skills --skill ${name}`;

function App() {
  const search = useRef<HTMLInputElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const position = useRef(0);
  const previous = useRef('');
  const [firstVisit, setFirstVisit] = useState(true);
  const [collection, setCollection] = useState<Collection>('all');
  const [preview, setPreview] = useState('');
  const [category, setCategory] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [copied, setCopied] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  const [headings, setHeadings] = useState<HeadingItem[]>([]);
  const [headerFloating, setHeaderFloating] = useState(false);
  const copyTimer = useRef<number>();
  const toastTimer = useRef<number>();
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [hash, setHash] = useState(window.location.hash);
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try { return parseTheme(localStorage.getItem(THEME_KEY)); } catch { return 'system'; }
  });
  const [systemDark, setSystemDark] = useState(() =>
    window.matchMedia('(prefers-color-scheme: dark)').matches,
  );

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2000);
  }, []);

  useEffect(() => {
    const old = history.scrollRestoration;
    history.scrollRestoration = 'manual';
    function shortcut(e: KeyboardEvent) {
      if (!search.current || e.altKey || e.isComposing) return;
      if ((e.key === '/' && document.activeElement !== search.current) ||
          ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) {
        e.preventDefault();
        search.current.focus();
        search.current.select();
      }
    }
    window.addEventListener('keydown', shortcut);
    return () => {
      window.clearTimeout(copyTimer.current);
      window.clearTimeout(toastTimer.current);
      history.scrollRestoration = old;
      window.removeEventListener('keydown', shortcut);
    };
  }, []);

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

  // Tip 008: float translucent header bar once hero scrolls past viewport top.
  useEffect(() => {
    let frame = 0;
    const sync = () => {
      frame = 0;
      const threshold = heroRef.current ? heroRef.current.getBoundingClientRect().bottom <= 0 : window.scrollY > 120;
      setHeaderFloating(prev => (prev === threshold ? prev : threshold));
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(sync);
    };
    sync();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [hash]);

  useEffect(() => {
    const controller = new AbortController();
    const endpoint = location.hostname.endsWith('.github.io') ? 'https://skills.hmck.me/api/install-counts' : '/api/install-counts';
    const refresh = () => {
      if (document.hidden) return;
      fetch(endpoint, { signal: controller.signal, priority: 'low' })
        .then(response => response.ok ? response.json() : null)
        .then(data => {
          if (data?.counts && typeof data.counts === 'object') setCounts(data.counts);
        })
        .catch(() => { /* Keep the skills.sh link if stats are unavailable. */ });
    };
    refresh();
    const timer = window.setInterval(refresh, 300_000);
    return () => { controller.abort(); window.clearInterval(timer); };
  }, []);

  useEffect(() => {
    const update = () => {
      const nextHash = window.location.hash;
      const detail = nextHash.startsWith('#/skills/');
      if (detail && search.current) {
        position.current = window.scrollY;
      }
      setFirstVisit(false);
      setHeadings([]);
      setHash(nextHash);
      window.requestAnimationFrame(() => {
        window.scrollTo({ top: detail ? 0 : position.current, behavior: 'instant' });
        if (!detail && previous.current) {
          document.getElementById(previous.current)?.focus({ preventScroll: true });
        } else {
          document.getElementById('main')?.focus({ preventScroll: true });
        }
      });
    };
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);

  function changeFilters(next: Collection, group: string) {
    if (collection === next && category === group) return;
    setCollection(next);
    setCategory(group);
    setPreview('');
  }

  function reset() {
    changeFilters('all', 'all');
    setQuery('');
    setPreview('');
    search.current?.focus({ preventScroll: true });
  }

  const detailName = hash.startsWith('#/skills/') ? hash.slice('#/skills/'.length) : '';
  const selectedIndex = skills.findIndex(skill => skill.name === detailName);
  const selected = selectedIndex >= 0 ? skills[selectedIndex] : undefined;
  const prevSkill = selectedIndex > 0 ? skills[selectedIndex - 1] : undefined;
  const nextSkill = selectedIndex >= 0 && selectedIndex < skills.length - 1 ? skills[selectedIndex + 1] : undefined;

  const term = query.trim().toLowerCase();
  const matches = skills.filter(skill => (category === 'all' || skill.category === category)
    && [skill.name, skill.description, ...(labels[skill.name] ?? [])].some(text => text.toLowerCase().includes(term)));

  const groups = {
    all: matches,
    featured: matches.filter(skill => featured.includes(skill.name)),
    recent: recent.filter(skill => matches.includes(skill)),
  };
  const shown = groups[collection];

  async function copy(key: string, command: string) {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(key);
      showToast(key === '__all__' ? '已复制全部安装命令' : `已复制 ${key} 安装命令`);
      window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopied(''), 2000);
    } catch {
      window.prompt('复制安装命令：', command);
    }
  }

  const installStats = (name: string, visible = true) => (
    <a href={`https://skills.sh/hongmengchen/skills/${name}`} tabIndex={visible ? 0 : -1}>
      {counts[name] != null ? <RevealCount text={`安装 ${counts[name].toLocaleString()} 次`} /> : 'skills.sh'}
    </a>
  );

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

  return (
    <MotionConfig reducedMotion="user">
      <a className="skip" href="#main" onClick={event => { event.preventDefault(); document.getElementById('main')?.focus(); }}>跳转到正文</a>
      {selected && <ReadingProgress />}

      <div className="site-header-slot">
      <header className="site-header" data-floating={headerFloating || undefined}>
        <div className={selected ? 'site-header-inner site-header-detail' : 'site-header-inner'}>
          <a className="brand" href="https://hmck.me/" aria-label="鸿蒙初开，返回个人网站">
            <span aria-hidden="true" dangerouslySetInnerHTML={{ __html: mark }} />
          </a>
          {headerFloating && (
            <motion.a
              className="floating-crumb"
              href="#/"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, ease: EASE_OUT_STRONG }}
            >
              {selected ? (labels[selected.name]?.[0] ?? selected.name) : '技能目录'}
            </motion.a>
          )}
          <div className="header-controls">
            <GitHubStarButton />
            <motion.button
              type="button"
              className="preference-button"
              aria-label={themeLabel}
              title={themeLabel}
              whileTap={{ scale: 0.92 }}
              onClick={onThemeClick}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={theme}
                  className="theme-icon-wrap"
                  initial={{ opacity: 0, rotate: -24, scale: 0.85 }}
                  animate={{ opacity: 1, rotate: 0, scale: 1 }}
                  exit={{ opacity: 0, rotate: 24, scale: 0.85 }}
                  transition={{ duration: 0.16, ease: EASE_OUT_STRONG }}
                >
                  <ThemeIcon mode={theme} />
                </motion.span>
              </AnimatePresence>
            </motion.button>
            <a className="profile-avatar-link" href="https://about.hmck.me/" aria-label="个人简介：鸿蒙初开" title="个人简介">
              <img src={avatarNav} width="32" height="32" alt="" decoding="async" />
            </a>
          </div>
        </div>
      </header>
      </div>

      <main id="main" className={selected ? 'wrap wrap-detail' : 'wrap'} tabIndex={-1}>
        <AnimatePresence mode="wait" initial={false}>
          {detailName ? (
            selected ? (
              <motion.div
                key={`detail-${selected.name}`}
                className={headings.length >= 2 ? 'detail-shell has-outline' : 'detail-shell'}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6, transition: { duration: 0.12, ease: EASE_IN } }}
                transition={{ duration: 0.26, ease: EASE_OUT_STRONG }}
              >
                <article className="detail">
                  <a className="back" href="#/"><Chevron />技能目录</a>
                  <h1>{labels[selected.name]?.[0] ?? selected.name}</h1>
                  <div className="meta">
                    <code>{selected.name}</code>
                    {syncedSkills.has(selected.name) && <span className="sync-badge">自动同步</span>}
                    {selected.updated && <time dateTime={selected.updated}>{selected.updated} 更新</time>}
                    {installStats(selected.name)}
                  </div>
                  <p className="detail-description">{labels[selected.name]?.[1] ?? selected.description}</p>
                  <div className="detail-actions">
                    <InstallButton name={selected.name} copied={copied === selected.name} onCopy={copy} />
                    <a href={`${repo}/tree/main/${selected.path}`}>在 GitHub 查看源码 ↗</a>
                  </div>
                  <div className="markdown">
                    <Suspense fallback={
                      <div className="reader-skeleton" role="status" aria-label="正在读取使用说明…">
                        <span className="sk-line sk-w60" />
                        <span className="sk-line sk-w100" />
                        <span className="sk-line sk-w85" />
                        <span className="sk-block" />
                      </div>
                    }>
                      <Reader key={selected.name} name={selected.name} repo={repo} onHeadings={setHeadings} onCopyToast={showToast} />
                    </Suspense>
                  </div>
                  {(prevSkill || nextSkill) && (
                    <nav className="pager" aria-label="相邻技能">
                      {prevSkill ? (
                        <a className="pager-card pager-prev" href={`#/skills/${prevSkill.name}`}>
                          <span className="pager-dir">← 上一个</span>
                          <strong>{labels[prevSkill.name]?.[0] ?? prevSkill.name}</strong>
                          <code>{prevSkill.name}</code>
                        </a>
                      ) : <span />}
                      {nextSkill ? (
                        <a className="pager-card pager-next" href={`#/skills/${nextSkill.name}`}>
                          <span className="pager-dir">下一个 →</span>
                          <strong>{labels[nextSkill.name]?.[0] ?? nextSkill.name}</strong>
                          <code>{nextSkill.name}</code>
                        </a>
                      ) : <span />}
                    </nav>
                  )}
                </article>
                <SkillOutline headings={headings} />
              </motion.div>
            ) : (
              <motion.div
                key="not-found"
                className="detail"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22, ease: EASE_OUT_STRONG }}
              >
                <a className="back" href="#/"><Chevron />技能目录</a>
                <h1>没有找到该技能</h1>
                <p>这个技能可能已更名或移除。</p>
              </motion.div>
            )
          ) : (
            <motion.div
              key="catalog-view"
              initial={firstVisit ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6, transition: { duration: 0.12, ease: EASE_IN } }}
              transition={{ duration: 0.24, ease: EASE_OUT_STRONG }}
            >
              <section ref={heroRef} className={firstVisit ? 'hero opening' : 'hero'} aria-labelledby="catalog-title">
                <h1 id="catalog-title">技能目录</h1>
                <p className="intro">按需安装，扩展编程助手的能力。</p>
              </section>
              <section aria-label="技能目录" className="catalog">
                <div className="toolbar">
                  <div className="filters" role="group" aria-label="浏览技能">
                    {collections.map(([value, label]) => (
                      <button
                        key={value}
                        type="button"
                        className="filter"
                        data-label={label}
                        aria-pressed={collection === value}
                        onClick={() => changeFilters(value, category)}
                      >
                        <span className="filter-label">{label}</span>
                        <SlideNumber value={groups[value].length} className="total" />
                        {collection === value && (
                          <motion.span
                            layoutId="collection-indicator"
                            className="indicator"
                            transition={SPRING_SNAPPY}
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    ))}
                  </div>
                  <div className="criteria">
                    <CategoryDropdown
                      value={category}
                      options={categories}
                      onChange={nextCat => changeFilters(collection, nextCat)}
                    />
                    <label className="search">
                      <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="10" cy="10" r="7" /><path d="m15 15 6 6" /></svg>
                      <input
                        ref={search}
                        type="search"
                        placeholder="搜索名称或用途"
                        aria-label="搜索技能或描述"
                        value={query}
                        onChange={e => { setQuery(e.target.value); setPreview(''); }}
                        onKeyDown={e => {
                          if (e.nativeEvent.isComposing) return;
                          const first = document.querySelector<HTMLAnchorElement>('.skill h2 a');
                          if (e.key === 'Enter') first?.click();
                          if (e.key === 'ArrowDown' && first) { e.preventDefault(); first.focus(); }
                        }}
                      />
                      {!query && <kbd>/</kbd>}
                    </label>
                  </div>
                </div>
                <div role="status" className="sr-only">找到 {shown.length} 项技能</div>
                <div className="list">
                  <AnimatePresence mode="popLayout" initial={false}>
                    {shown.length ? shown.map((skill, idx) => {
                      const expanded = preview === skill.name;
                      const [title, summary] = labels[skill.name] ?? [skill.name, skill.description];
                      const delay = Math.min(idx, 8) * 0.028;
                      return (
                        <motion.article
                          layout="position"
                          className="skill"
                          key={skill.name}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6, transition: { duration: 0.14, ease: EASE_IN } }}
                          transition={{
                            layout: { duration: 0.28, ease: EASE_OUT_STRONG },
                            opacity: { duration: 0.2, delay, ease: EASE_OUT_STRONG },
                            y: { duration: 0.26, delay, ease: EASE_OUT_STRONG },
                          }}
                        >
                          <div className="skill-content">
                            <h2>
                              <a
                                onPointerEnter={() => void loadReader().catch(() => {})}
                                id={'row-' + skill.name}
                                onClick={e => { previous.current = e.currentTarget.id; }}
                                href={`#/skills/${skill.name}`}
                              >
                                {title}
                              </a>
                              {title !== skill.name && <code>{skill.name}</code>}
                              {syncedSkills.has(skill.name) && <span className="sync-dot" title="来自工具仓自动同步" aria-label="来自工具仓自动同步" />}
                            </h2>
                            <p className="description">{summary}</p>
                          </div>
                          <div className="row-actions">
                            <button
                              type="button"
                              className="preview-toggle"
                              aria-label={(expanded ? '收起' : '预览') + title}
                              aria-expanded={expanded}
                              aria-controls={'preview-' + skill.name}
                              onClick={() => setPreview(expanded ? '' : skill.name)}
                            >
                              {expanded ? '收起' : '预览'}<Chevron />
                            </button>
                            <InstallButton name={skill.name} copied={copied === skill.name} onCopy={copy} />
                          </div>
                          <div className="quick" id={'preview-' + skill.name} aria-hidden={!expanded}>
                            <div>
                              <motion.div
                                className="quick-body"
                                initial={false}
                                animate={expanded ? { opacity: 1, y: 0 } : { opacity: 0, y: -6 }}
                                transition={{ duration: 0.22, delay: expanded ? 0.04 : 0, ease: EASE_OUT_STRONG }}
                              >
                                <p>{skill.description}</p>
                                <code>{installCommand(skill.name)}</code>
                                <div className="meta">
                                  <a
                                    href={`#/skills/${skill.name}`}
                                    tabIndex={expanded ? 0 : -1}
                                    onClick={() => { previous.current = 'row-' + skill.name; }}
                                  >
                                    查看完整用法
                                  </a>
                                  <span>{categories.find(([value]) => value === skill.category)?.[1]}</span>
                                  {syncedSkills.has(skill.name) && <span>自动同步</span>}
                                  {skill.updated && <time dateTime={skill.updated}>{skill.updated} 更新</time>}
                                  {installStats(skill.name, expanded)}
                                </div>
                              </motion.div>
                            </div>
                          </div>
                        </motion.article>
                      );
                    }) : (
                      <motion.div
                        key="empty-state"
                        className="empty"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.22, ease: EASE_OUT_STRONG }}
                      >
                        <p>没有匹配的技能</p>
                        <p className="empty-hint">试试更短的关键词，或切回全部分类。</p>
                        <button type="button" className="reset-btn" onClick={reset}>查看全部技能</button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </section>
              <aside className="install">
                <h2>从终端安装</h2>
                <p>运行以下命令，选择要安装的技能。</p>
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
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className={selected ? 'wrap wrap-detail foot' : 'wrap foot'}>
        <span>© {new Date().getFullYear()} 鸿蒙初开</span>
        <span><a href="https://hmck.me/">个人网站</a><a href={repo}>查看源码 ↗</a></span>
      </footer>
      <CopyToast message={toast} />
      <ScrollToTop />
    </MotionConfig>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
