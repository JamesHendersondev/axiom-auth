import { createHighlighter, type Highlighter } from 'shiki';

let highlighterPromise: Promise<Highlighter> | null = null;

const getHighlighterInstance = () => {
  if (!highlighterPromise) {
    highlighterPromise = createHighlighter({
      themes: ['github-dark'],
      langs: ['typescript'],
    });
  }
  return highlighterPromise;
};

export const highlightCode = async (code: string) => {
  const highlighter = await getHighlighterInstance();

  return highlighter.codeToHtml(code, {
    lang: 'typescript',
    theme: 'github-dark',
  });
};
