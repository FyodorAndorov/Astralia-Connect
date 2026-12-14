import React, { useMemo } from 'react';
import { renderMarkdownToHtml } from '../utils/markdown';

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content, className = '' }) => {
  const html = useMemo(() => renderMarkdownToHtml(content), [content]);

  return (
    <div
      className={`astral-prose ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};
