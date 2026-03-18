import { SupabaseClient } from '@supabase/supabase-js';

export const DEFAULT_PAGE_SIZE = 50;
export const MAX_PAGE_SIZE = 200;
export const DEFAULT_TIMEOUT_MS = 10000;

export interface PaginationParams {
  page?: number;
  pageSize?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  count: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasMore: boolean;
}

export function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number = DEFAULT_TIMEOUT_MS
): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error('Operation timed out')), timeoutMs)
    ),
  ]);
}

export async function paginatedQuery<T>(
  query: any,
  params: PaginationParams = {}
): Promise<PaginatedResponse<T>> {
  const page = params.page || 1;
  const pageSize = Math.min(params.pageSize || DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE);
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const { data, error, count } = await withTimeout(
    query.range(from, to),
    DEFAULT_TIMEOUT_MS
  );

  if (error) {
    throw error;
  }

  const totalPages = count ? Math.ceil(count / pageSize) : 0;

  return {
    data: data || [],
    count: count || 0,
    page,
    pageSize,
    totalPages,
    hasMore: page < totalPages,
  };
}

export async function batchInsert<T>(
  supabase: SupabaseClient,
  table: string,
  records: T[],
  batchSize: number = 100
): Promise<void> {
  for (let i = 0; i < records.length; i += batchSize) {
    const batch = records.slice(i, i + batchSize);
    const { error } = await withTimeout(
      supabase.from(table).insert(batch),
      DEFAULT_TIMEOUT_MS * 2
    );

    if (error) {
      throw new Error(`Batch insert failed at index ${i}: ${error.message}`);
    }
  }
}

export async function batchUpdate<T extends { id: string }>(
  supabase: SupabaseClient,
  table: string,
  records: T[],
  batchSize: number = 100
): Promise<void> {
  for (let i = 0; i < records.length; i += batchSize) {
    const batch = records.slice(i, i + batchSize);

    for (const record of batch) {
      const { error } = await withTimeout(
        supabase.from(table).update(record).eq('id', record.id),
        DEFAULT_TIMEOUT_MS
      );

      if (error) {
        throw new Error(`Update failed for record ${record.id}: ${error.message}`);
      }
    }
  }
}

export interface RetryOptions {
  maxRetries?: number;
  baseDelayMs?: number;
  maxDelayMs?: number;
  retryableErrors?: string[];
}

export async function withRetry<T>(
  fn: () => Promise<T>,
  options: RetryOptions = {}
): Promise<T> {
  const {
    maxRetries = 3,
    baseDelayMs = 1000,
    maxDelayMs = 10000,
    retryableErrors = ['PGRST301', 'PGRST504', 'network', 'timeout'],
  } = options;

  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;

      const isRetryable = retryableErrors.some((msg) =>
        error?.message?.toLowerCase().includes(msg.toLowerCase())
      );

      if (!isRetryable || attempt === maxRetries) {
        throw error;
      }

      const delayMs = Math.min(baseDelayMs * Math.pow(2, attempt), maxDelayMs);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }

  throw lastError;
}

export function buildDateRangeFilter(
  startDate?: Date,
  endDate?: Date
): { gte?: string; lte?: string } {
  const filter: { gte?: string; lte?: string } = {};

  if (startDate) {
    filter.gte = startDate.toISOString();
  }

  if (endDate) {
    filter.lte = endDate.toISOString();
  }

  return filter;
}

export async function countRecords(
  query: any,
  timeout: number = DEFAULT_TIMEOUT_MS
): Promise<number> {
  const { count, error } = await withTimeout(
    query.select('*', { count: 'exact', head: true }),
    timeout
  );

  if (error) {
    throw error;
  }

  return count || 0;
}
