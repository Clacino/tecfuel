export function safeJsonParse<T>(json: string | null | undefined, defaultValue: T): T {
  if (!json) {
    return defaultValue;
  }

  try {
    const parsed = JSON.parse(json);
    return parsed as T;
  } catch (error) {
    console.warn('Failed to parse JSON, using default value:', error);
    return defaultValue;
  }
}

export function safeJsonStringify<T>(value: T, defaultValue = '{}'): string {
  try {
    return JSON.stringify(value);
  } catch (error) {
    console.warn('Failed to stringify JSON, using default value:', error);
    return defaultValue;
  }
}

export async function safeAsyncJsonParse<T>(
  getJson: () => Promise<string | null>,
  defaultValue: T
): Promise<T> {
  try {
    const json = await getJson();
    return safeJsonParse(json, defaultValue);
  } catch (error) {
    console.warn('Failed to get or parse JSON, using default value:', error);
    return defaultValue;
  }
}
