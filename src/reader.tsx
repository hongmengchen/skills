import { isValidElement, useEffect, useMemo, useState, type ReactNode } from 'react';
import Markdown, { defaultUrlTransform } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { AnimatePresence, motion } from 'motion/react';
import type { HeadingItem } from './motion-ui';
import skills from './catalog.json';

function extractText(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(extractText).join('');
  if (isValidElement<{ children?: ReactNode }>(node)) return extractText(node.props.children);
  return '';
}

function slugify(raw: string, index: number): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[`~!@#$%^&*()+=[\]{};:'",.<>?/\\|]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return cleaned ? `sec-${cleaned}` : `sec-${index + 1}`;
}

function extractHeadings(markdown: string): HeadingItem[] {
  const items: HeadingItem[] = [];
  const used = new Map<string, number>();
  let fenced = false;
  for (const line of markdown.split(/\r?\n/)) {
    if (/^\s*(```|~~~)/.test(line)) {
      fenced = !fenced;
      continue;
    }
    if (fenced) continue;
    const match = line.match(/^##\s+(.+?)\s*$/);
    if (!match) continue;
    const text = match[1].replace(/`([^`]+)`/g, '$1').trim();
    if (!text) continue;
    const base = slugify(text, items.length);
    const count = used.get(base) ?? 0;
    used.set(base, count + 1);
    items.push({ id: count === 0 ? base : `${base}-${count}`, text });
  }
  return items;
}

function extractCodeInfo(children: ReactNode): { lang?: string; text: string } {
  if (isValidElement<{ className?: string; children?: ReactNode }>(children)) {
    const className = typeof children.props.className === 'string' ? children.props.className : '';
    const langMatch = className.match(/\blanguage-([a-z0-9_+-]+)/i);
    const lang = langMatch?.[1]?.toLowerCase();
    const raw = children.props.children;
    const text = Array.isArray(raw) ? raw.join('') : typeof raw === 'string' ? raw : '';
    return { lang: lang && lang !== 'text' && lang !== 'plaintext' ? lang : undefined, text: text.replace(/\n$/, '') };
  }
  return { text: typeof children === 'string' ? children.replace(/\n$/, '') : '' };
}

function MarkdownCodeBlock({
  children,
  onCopyToast,
}: {
  children?: ReactNode;
  onCopyToast?: (message: string) => void;
}) {
  const [copied, setCopied] = useState(false);
  const { lang, text } = extractCodeInfo(children);

  async function onCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      onCopyToast?.('已复制代码片段');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt('复制代码：', text);
    }
  }

  return (
    <div className="code-block">
      {lang && <span className="code-lang" aria-hidden="true">{lang}</span>}
      <button
        type="button"
        className="code-copy-btn"
        data-copied={copied ? 'true' : undefined}
        aria-label={copied ? '已复制代码' : '复制代码'}
        onClick={() => void onCopy()}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={copied ? 'done' : 'idle'}
            initial={{ opacity: 0, y: 2 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -2 }}
            transition={{ duration: 0.14 }}
          >
            {copied ? '已复制 ✓' : '复制'}
          </motion.span>
        </AnimatePresence>
      </button>
      <pre>{children}</pre>
    </div>
  );
}

export default function Reader({
  name,
  repo,
  onHeadings,
  onCopyToast,
}: {
  name: string;
  repo: string;
  onHeadings?: (items: HeadingItem[]) => void;
  onCopyToast?: (message: string) => void;
}) {
  const selected = skills.find(item => item.name === name);
  const headings = useMemo(() => (selected ? extractHeadings(selected.content) : []), [selected]);

  useEffect(() => {
    onHeadings?.(headings);
    return () => onHeadings?.([]);
  }, [headings, onHeadings]);

  if (!selected) return null;

  let h2Index = 0;
  let seenH1 = false;

  return (
    <Markdown
      remarkPlugins={[remarkGfm]}
      components={{
        h1: ({ children }) => {
          if (!seenH1) {
            seenH1 = true;
            return null;
          }
          return <h2>{children}</h2>;
        },
        h2: ({ children }) => {
          const item = headings[h2Index++];
          const id = item?.id ?? slugify(extractText(children), h2Index);
          return <h2 id={id}>{children}</h2>;
        },
        pre: ({ children }) => <MarkdownCodeBlock onCopyToast={onCopyToast}>{children}</MarkdownCodeBlock>,
      }}
      urlTransform={(url, key) => {
        const safe = defaultUrlTransform(url);
        if (!safe || /^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(safe)) return safe;
        if (safe.startsWith('#')) return `${repo}/blob/main/${selected.path}/SKILL.md${safe}`;
        return new URL(safe, `${repo}/${key === 'src' ? 'raw' : 'blob'}/main/${selected.path}/`).href;
      }}
    >
      {selected.content}
    </Markdown>
  );
}
