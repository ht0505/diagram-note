import { DEFAULT_MERMAID_CODE } from '../constants/noteStatus';
import { getSupabaseClient } from '../lib/supabase';
import type { Project } from '../types/models';

export async function fetchProjects(): Promise<Project[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .order('created_at', { ascending: true })
    .returns<Project[]>();
  if (error) {
    throw error;
  }
  return data ?? [];
}

async function seedInitialStep(projectId: string, userId: string): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase.from('steps').insert({
    project_id: projectId,
    user_id: userId,
    title: 'Step 1: 設計スタート',
    sort_order: 0,
    mermaid_code: DEFAULT_MERMAID_CODE,
    summary: '全体構成と最初のアイデアを整理',
  });
  if (error) {
    throw error;
  }
}

export async function createProject(
  userId: string,
  name: string,
): Promise<Project> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('projects')
    .insert({ user_id: userId, name: name.trim() })
    .select('*')
    .single<Project>();
  if (error) {
    throw error;
  }
  await seedInitialStep(data.id, userId);
  return data;
}

export async function deleteProject(projectId: string): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase
    .from('projects')
    .delete()
    .eq('id', projectId);
  if (error) {
    throw error;
  }
}
