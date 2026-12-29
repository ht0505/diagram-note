import { useEffect, useState } from 'react';
import { renderMermaidSvg } from '../lib/mermaidClient';

interface MermaidRenderState {
  svg: string;
  error: string | null;
  isRendering: boolean;
}

export function useMermaidRender(code: string): MermaidRenderState {
  const [state, setState] = useState<MermaidRenderState>({
    svg: '',
    error: null,
    isRendering: false,
  });

  useEffect(() => {
    let active = true;
    setState((prev) => ({ ...prev, isRendering: true }));
    void renderMermaidSvg(code).then((result) => {
      if (!active) {
        return;
      }
      setState({ svg: result.svg, error: result.error, isRendering: false });
    });
    return () => {
      active = false;
    };
  }, [code]);

  return state;
}
