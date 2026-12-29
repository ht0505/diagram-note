const DIAGRAM_PREFIX_RE = /^\[\[diag:([^\]]+)\]\]\r?\n?([\s\S]*)$/;

export interface DecodedNoteContent {
  diagramId: string;
  text: string;
}

export function parseNoteContent(raw: string): DecodedNoteContent {
  const match = raw.match(DIAGRAM_PREFIX_RE);
  if (!match) {
    return { diagramId: 'default', text: raw };
  }
  return { diagramId: match[1], text: match[2] };
}

export function encodeNoteContent(diagramId: string, text: string): string {
  return `[[diag:${diagramId}]]\n${text}`;
}
