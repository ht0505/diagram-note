import { useCallback, useEffect, useState } from 'react';
import { clampNoteFontSize, NOTE_FONT_STEP } from '../lib/canvasMath';
import { loadNoteFontSize, saveNoteFontSize } from '../lib/noteSizeStorage';

export function useNoteFontSize(noteId: string) {
  const [fontSize, setFontSize] = useState<number>(() => loadNoteFontSize(noteId));

  useEffect(() => {
    setFontSize(loadNoteFontSize(noteId));
  }, [noteId]);

  const changeFont = useCallback(
    (delta: number) => {
      setFontSize((prev) => {
        const next = clampNoteFontSize(prev + delta);
        saveNoteFontSize(noteId, next);
        return next;
      });
    },
    [noteId],
  );

  const shrinkFont = useCallback(() => changeFont(-NOTE_FONT_STEP), [changeFont]);
  const growFont = useCallback(() => changeFont(NOTE_FONT_STEP), [changeFont]);

  return { fontSize, shrinkFont, growFont };
}
