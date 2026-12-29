import mermaid from 'mermaid';

let isInitialized = false;
let renderCounter = 0;

function ensureMermaidInitialized(): void {
  if (isInitialized) {
    return;
  }
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: 'strict',
    theme: 'neutral',
    htmlLabels: false,
    flowchart: { htmlLabels: false, useMaxWidth: false },
    er: { useMaxWidth: false },
    sequence: { useMaxWidth: false },
    class: { htmlLabels: false, useMaxWidth: false },
  });
  isInitialized = true;
}

function formatMermaidError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function parseViewBoxSize(openTag: string): { w: number; h: number } | null {
  const match = openTag.match(/viewBox=["']\s*([-\d.]+)\s+([-\d.]+)\s+([\d.]+)\s+([\d.]+)\s*["']/i);
  if (!match) {
    return null;
  }
  const w = Number(match[3]);
  const h = Number(match[4]);
  if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) {
    return null;
  }
  return { w: Math.ceil(w), h: Math.ceil(h) };
}

function normalizeSvgDimensions(svg: string): string {
  return svg.replace(/^<svg\b[^>]*>/i, (openTag) => {
    const size = parseViewBoxSize(openTag);
    if (!size) {
      return openTag;
    }
    const stripped = openTag
      .replace(/\s(width|height)=["'][^"']*["']/gi, '')
      .replace(/max-width\s*:\s*[^;"']+;?/gi, '');
    return stripped.replace(
      /^<svg/i,
      `<svg width="${size.w}" height="${size.h}"`,
    );
  });
}

export interface MermaidRenderResult {
  svg: string;
  error: string | null;
}

export async function renderMermaidSvg(
  code: string,
): Promise<MermaidRenderResult> {
  const trimmed = code.trim();
  if (!trimmed) {
    return { svg: '', error: null };
  }
  ensureMermaidInitialized();
  try {
    await mermaid.parse(trimmed);
    renderCounter += 1;
    const { svg } = await mermaid.render(`mermaid-diagram-${renderCounter}`, trimmed);
    return { svg: normalizeSvgDimensions(svg), error: null };
  } catch (error) {
    return { svg: '', error: formatMermaidError(error) };
  }
}
