import AsyncStorage from '@react-native-async-storage/async-storage';
import { SupabaseCache } from './supabase-cache';
import { safeJsonParse, safeJsonStringify } from './safe-json';

interface InvalidationRule {
  cacheKey: string;
  dependsOn: string[];
  ttl?: number;
}

interface CacheMetadata {
  lastModified: number;
  version: number;
  userId?: string;
}

const CACHE_VERSION = 1;
const METADATA_KEY_PREFIX = '@cache_metadata:';

export class CacheInvalidationService {
  private rules: Map<string, InvalidationRule> = new Map();

  constructor() {
    this.setupRules();
  }

  private setupRules(): void {
    this.addRule({
      cacheKey: 'assets',
      dependsOn: ['asset_created', 'asset_updated', 'asset_deleted'],
      ttl: 5 * 60 * 1000,
    });

    this.addRule({
      cacheKey: 'measurements',
      dependsOn: ['measurement_created', 'measurement_updated', 'measurement_deleted'],
      ttl: 5 * 60 * 1000,
    });

    this.addRule({
      cacheKey: 'settings',
      dependsOn: ['settings_updated'],
      ttl: 15 * 60 * 1000,
    });

    this.addRule({
      cacheKey: 'company_members',
      dependsOn: ['member_added', 'member_removed', 'member_updated'],
      ttl: 10 * 60 * 1000,
    });
  }

  private addRule(rule: InvalidationRule): void {
    this.rules.set(rule.cacheKey, rule);
  }

  async invalidate(event: string, userId?: string): Promise<void> {
    const promises: Promise<void>[] = [];

    for (const [cacheKey, rule] of this.rules) {
      if (rule.dependsOn.includes(event)) {
        promises.push(this.invalidateCache(cacheKey, userId));
      }
    }

    await Promise.all(promises);
  }

  async invalidateCache(cacheKey: string, userId?: string): Promise<void> {
    try {
      const metadataKey = `${METADATA_KEY_PREFIX}${cacheKey}`;
      await AsyncStorage.removeItem(metadataKey);

      switch (cacheKey) {
        case 'assets':
          await SupabaseCache.setAssets([], userId);
          break;
        case 'measurements':
          await SupabaseCache.setMeasurements([], userId);
          break;
        case 'settings':
          await AsyncStorage.removeItem('@supabase_cache:settings');
          break;
        default:
          break;
      }
    } catch (error) {
      console.warn(`Failed to invalidate cache for ${cacheKey}:`, error);
    }
  }

  async invalidateAll(userId?: string): Promise<void> {
    await SupabaseCache.clearCache(userId);

    const keys = await AsyncStorage.getAllKeys();
    const metadataKeys = keys.filter((key) => key.startsWith(METADATA_KEY_PREFIX));

    if (metadataKeys.length > 0) {
      await AsyncStorage.multiRemove(metadataKeys);
    }
  }

  async getCacheMetadata(cacheKey: string): Promise<CacheMetadata | null> {
    try {
      const metadataKey = `${METADATA_KEY_PREFIX}${cacheKey}`;
      const metadata = await AsyncStorage.getItem(metadataKey);
      return safeJsonParse(metadata, null);
    } catch (error) {
      return null;
    }
  }

  async setCacheMetadata(cacheKey: string, metadata: CacheMetadata): Promise<void> {
    try {
      const metadataKey = `${METADATA_KEY_PREFIX}${cacheKey}`;
      await AsyncStorage.setItem(metadataKey, safeJsonStringify(metadata, '{}'));
    } catch (error) {
      console.warn(`Failed to set cache metadata for ${cacheKey}:`, error);
    }
  }

  async isCacheValid(cacheKey: string): Promise<boolean> {
    const rule = this.rules.get(cacheKey);
    if (!rule) {
      return false;
    }

    const metadata = await this.getCacheMetadata(cacheKey);
    if (!metadata) {
      return false;
    }

    if (metadata.version !== CACHE_VERSION) {
      return false;
    }

    if (rule.ttl) {
      const age = Date.now() - metadata.lastModified;
      if (age > rule.ttl) {
        return false;
      }
    }

    return true;
  }

  async touchCache(cacheKey: string, userId?: string): Promise<void> {
    const metadata: CacheMetadata = {
      lastModified: Date.now(),
      version: CACHE_VERSION,
      userId,
    };

    await this.setCacheMetadata(cacheKey, metadata);
  }

  async invalidateStaleCache(): Promise<void> {
    const promises: Promise<void>[] = [];

    for (const [cacheKey] of this.rules) {
      promises.push(
        (async () => {
          const isValid = await this.isCacheValid(cacheKey);
          if (!isValid) {
            await this.invalidateCache(cacheKey);
          }
        })()
      );
    }

    await Promise.all(promises);
  }

  async getCacheStats(): Promise<{
    totalCaches: number;
    validCaches: number;
    staleCaches: number;
  }> {
    const cacheKeys = Array.from(this.rules.keys());
    let validCount = 0;
    let staleCount = 0;

    for (const cacheKey of cacheKeys) {
      const isValid = await this.isCacheValid(cacheKey);
      if (isValid) {
        validCount++;
      } else {
        staleCount++;
      }
    }

    return {
      totalCaches: cacheKeys.length,
      validCaches: validCount,
      staleCaches: staleCount,
    };
  }
}

export const cacheInvalidation = new CacheInvalidationService();

export async function invalidateOnAssetChange(): Promise<void> {
  await cacheInvalidation.invalidate('asset_created');
  await cacheInvalidation.invalidate('asset_updated');
}

export async function invalidateOnMeasurementChange(): Promise<void> {
  await cacheInvalidation.invalidate('measurement_created');
  await cacheInvalidation.invalidate('measurement_updated');
}

export async function invalidateOnSettingsChange(): Promise<void> {
  await cacheInvalidation.invalidate('settings_updated');
}
