import { isValidElement, useState, type ReactNode } from 'react';
import Markdown, { defaultUrlTransform } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import skills from './catalog.json';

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

function MarkdownCodeBlock({ children }: { children?: ReactNode }) {
  const [copied, setCopied] = useState(false);
  const { lang, text } = extractCodeInfo(children);

  async function onCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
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
        aria-label="复制代码"
        onClick={() => void onCopy()}
      >
        {copied ? '已复制 ✓' : '复制'}
      </button>
      <pre>{children}</pre>
    </div>
  );
}

export default function Reader({name,repo}: {name:string;repo:string}) {
  const selected = skills.find(item=>item.name===name);
  if(!selected) return null;
  return (
          <Markdown
            remarkPlugins={[remarkGfm]}
            components={{
              h1: ({ children }) => children === name ? null : <h2>{children}</h2>,
              pre: ({ children }) => <MarkdownCodeBlock>{children}</MarkdownCodeBlock>,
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
