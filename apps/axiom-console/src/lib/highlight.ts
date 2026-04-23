import { createHighlighter, type Highlighter } from 'shiki';

let highlighterPromise: Promise<Highlighter> | null = null;

const getHighlighter = () => {
  if (!highlighterPromise) {
    highlighterPromise = createHighlighter({
      themes: ['github-dark'],
      langs: ['typescript'],
    });
  }
  return highlighterPromise;
};

export const highlightCode = async (code: string) => {
  const highlighter = await getHighlighter();
  return highlighter.codeToTokens(code, {
    lang: 'typescript',
    theme: 'github-dark',
  });
};
