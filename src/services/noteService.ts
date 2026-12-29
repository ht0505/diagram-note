import { getSupabaseClient } from '../lib/supabase';
import type { Note } from '../types/models';

export type NotePatch = Partial<
  Pick<Note, 'content' | 'status' | 'pos_x' | 'pos_y'>
>;

export interface CreateNoteInput {
  stepId: string;
  userId: string;
  posX: number;
  posY: number;
  content?: string;
}

export async function fetchNotes(stepId: string): Promise<Note[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('notes')
    .select('*')
    .eq('step_id', stepId)
    .order('created_at', { ascending: true })
    .returns<Note[]>();
  if (error) {
    throw error;
  }
  return data ?? [];
}

export async function createNote(input: CreateNoteInput): Promise<Note> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('notes')
    .insert({
      step_id: input.stepId,
      user_id: input.userId,
      content: input.content ?? '',
      status: 'understood',
      pos_x: input.posX,
      pos_y: input.posY,
    })
    .select('*')
    .single<Note>();
  if (error) {
    throw error;
  }
  return data;
}

export async function updateNote(
  noteId: string,
  patch: NotePatch,
): Promise<Note> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('notes')
    .update(patch)
    .eq('id', noteId)
    .select('*')
    .single<Note>();
  if (error) {
    throw error;
  }
  return data;
}

export async function deleteNote(noteId: string): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase.from('notes').delete().eq('id', noteId);
  if (error) {
    throw error;
  }
}
