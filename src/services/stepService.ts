import { DEFAULT_MERMAID_CODE } from '../constants/noteStatus';
import { getSupabaseClient } from '../lib/supabase';
import type { Step } from '../types/models';

export type StepPatch = Partial<
  Pick<Step, 'title' | 'mermaid_code' | 'summary' | 'sort_order'>
>;

export interface CreateStepInput {
  projectId: string;
  userId: string;
  title: string;
  sortOrder: number;
}

export async function fetchSteps(projectId: string): Promise<Step[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('steps')
    .select('*')
    .eq('project_id', projectId)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true })
    .returns<Step[]>();
  if (error) {
    throw error;
  }
  return data ?? [];
}

export async function createStep(input: CreateStepInput): Promise<Step> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('steps')
    .insert({
      project_id: input.projectId,
      user_id: input.userId,
      title: input.title.trim(),
      sort_order: input.sortOrder,
      mermaid_code: DEFAULT_MERMAID_CODE,
      summary: '',
    })
    .select('*')
    .single<Step>();
  if (error) {
    throw error;
  }
  return data;
}

export async function updateStep(
  stepId: string,
  patch: StepPatch,
): Promise<Step> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('steps')
    .update(patch)
    .eq('id', stepId)
    .select('*')
    .single<Step>();
  if (error) {
    throw error;
  }
  return data;
}

export async function deleteStep(stepId: string): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase.from('steps').delete().eq('id', stepId);
  if (error) {
    throw error;
  }
}

export async function swapStepOrder(first: Step, second: Step): Promise<void> {
  const firstOrder = first.sort_order;
  const secondOrder = second.sort_order;
  const [updatedFirstOrder, updatedSecondOrder] =
    firstOrder === secondOrder ? [0, 1] : [secondOrder, firstOrder];
  await Promise.all([
    updateStep(first.id, { sort_order: updatedFirstOrder }),
    updateStep(second.id, { sort_order: updatedSecondOrder }),
  ]);
}

export interface BulkInsertStepRow {
  project_id: string;
  user_id: string;
  title: string;
  sort_order: number;
  mermaid_code: string;
  summary: string;
}

export async function deleteStepsByProject(projectId: string): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase
    .from('steps')
    .delete()
    .eq('project_id', projectId);
  if (error) {
    throw error;
  }
}

export async function bulkInsertSteps(
  rows: BulkInsertStepRow[],
): Promise<Step[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('steps')
    .insert(rows)
    .select('*')
    .returns<Step[]>();
  if (error) {
    throw error;
  }
  return data ?? [];
}
