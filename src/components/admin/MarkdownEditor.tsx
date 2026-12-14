import React, { useRef, useState } from 'react';
import {
  Bold,
  Code,
  Columns2,
  Eye,
  Heading2,
  Image as ImageIcon,
  Italic,
  Link2,
  List,
  PenLine,
  Quote,
  Table,
} from 'lucide-react';
import { MarkdownRenderer } from '../MarkdownRenderer';

interface MarkdownEditorProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  minHeight?: string;
  label?: string;
}

export const MarkdownEditor: React.FC<MarkdownEditorProps> = ({
  value,
  onChange,
  placeholder = 'เขียนเนื้อหาด้วย Markdown... รองรับหัวข้อ ตาราง โค้ด และลิงก์สารานุกรม [[slug|ชื่อ]]',
  minHeight = 'min-h-[260px]',
  label,
}) => {
  const [mode, setMode] = useState<'split' | 'edit' | 'preview'>('split');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const insertSnippet = (before: string, after = '', defaultText = '') => {
    const el = textareaRef.current;
    if (!el) {
      onChange(`${value}${before}${defaultText}${after}`);
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.slice(start, end) || defaultText;
    const next = value.slice(0, start) + before + selected + after + value.slice(end);
    onChange(next);
    setTimeout(() => {
      el.focus();
      const cursor = start + before.length + selected.length;
      el.setSelectionRange(cursor, cursor);
    }, 10);
  };

  const tools = [
    { icon: Heading2, title: 'หัวข้อ H2', action: () => insertSnippet('\n## ', '\n', 'หัวข้อหลัก') },
    { icon: Bold, title: 'ตัวหนา', action: () => insertSnippet('**', '**', 'ข้อความหนา') },
    { icon: Italic, title: 'ตัวเอียง', action: () => insertSnippet('*', '*', 'ข้อความเอียง') },
    { icon: Code, title: 'โค้ดบล็อก', action: () => insertSnippet('\n```json\n', '\n```\n', '{\n  "key": "value"\n}') },
    { icon: List, title: 'รายการ', action: () => insertSnippet('\n- ', '\n', 'รายการย่อย') },
    { icon: Quote, title: 'คำเน้น / Callout', action: () => insertSnippet('\n> ', '\n', 'หมายเหตุสำคัญ') },
    {
      icon: Table,
      title: 'ตาราง',
      action: () =>
        insertSnippet(
          '\n| หัวข้อ 1 | หัวข้อ 2 |\n| --- | --- |\n| ข้อมูล A | ข้อมูล B |\n',
          ''
        ),
    },
    { icon: Link2, title: 'ลิงก์ / Wiki Link', action: () => insertSnippet('[', '](https://)', 'ชื่อลิงก์') },
    { icon: ImageIcon, title: 'แทรกรูปภาพ', action: () => insertSnippet('![', '](./images/hero-astralia.jpg)', 'คำอธิบายภาพ') },
  ];

  return (
    <div className="space-y-1.5">
      {label && <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">{label}</label>}
      <div className="overflow-hidden rounded-2xl border border-sky-200 bg-white dark:border-sky-800/80 dark:bg-[#08152C]">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sky-100 bg-sky-50/70 px-3 py-2 dark:border-sky-900/70 dark:bg-[#0C1D3A]">
          <div className="flex flex-wrap items-center gap-1">
            {tools.map((t, idx) => {
              const Icon = t.icon;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={t.action}
                  title={t.title}
                  className="rounded-lg p-1.5 text-slate-600 transition hover:bg-sky-100 hover:text-blue-700 dark:text-slate-300 dark:hover:bg-sky-900/60 dark:hover:text-sky-300"
                >
                  <Icon className="h-4 w-4" />
                </button>
              );
            })}
          </div>

          <div className="inline-flex rounded-lg border border-sky-200 bg-white p-0.5 text-[11px] font-bold dark:border-sky-800 dark:bg-[#08152C]">
            <button
              type="button"
              onClick={() => setMode('edit')}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 ${
                mode === 'edit' ? 'bg-sky-500 text-white' : 'text-slate-500 dark:text-slate-300'
              }`}
            >
              <PenLine className="h-3 w-3" /> เขียน
            </button>
            <button
              type="button"
              onClick={() => setMode('split')}
              className={`hidden sm:inline-flex items-center gap-1 rounded-md px-2 py-1 ${
                mode === 'split' ? 'bg-sky-500 text-white' : 'text-slate-500 dark:text-slate-300'
              }`}
            >
              <Columns2 className="h-3 w-3" /> แบ่งจอ
            </button>
            <button
              type="button"
              onClick={() => setMode('preview')}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 ${
                mode === 'preview' ? 'bg-sky-500 text-white' : 'text-slate-500 dark:text-slate-300'
              }`}
            >
              <Eye className="h-3 w-3" /> พรีวิว
            </button>
          </div>
        </div>

        {/* Body */}
        <div
          className={`grid ${
            mode === 'split' ? 'grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-sky-100 dark:divide-sky-900/60' : 'grid-cols-1'
          }`}
        >
          {(mode === 'edit' || mode === 'split') && (
            <textarea
              ref={textareaRef}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder={placeholder}
              className={`${minHeight} w-full resize-y bg-transparent p-4 font-mono text-xs sm:text-sm leading-relaxed text-slate-800 placeholder-slate-400 focus:outline-none dark:text-slate-100`}
            />
          )}
          {(mode === 'preview' || mode === 'split') && (
            <div className={`${minHeight} max-h-[520px] overflow-y-auto bg-sky-50/20 p-4 dark:bg-[#0A1830]`}>
              {value.trim() ? (
                <MarkdownRenderer content={value} />
              ) : (
                <p className="text-xs italic text-slate-400">ตัวอย่างการแสดงผลจะปรากฏที่นี่ทันทีเมื่อคุณเริ่มพิมพ์...</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
