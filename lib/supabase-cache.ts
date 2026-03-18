import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Asset, FuelMeasurement, UserSettings } from './types';
import { safeJsonParse, safeJsonStringify } from './safe-json';

const CACHE_KEYS = {
  ASSETS: '@supabase_cache:assets',
  MEASUREMENTS: '@supabase_cache:measurements',
  SETTINGS: '@supabase_cache:settings',
  LAST_SYNC: '@supabase_cache:last_sync',
  SYNC_STATUS: '@supabase_cache:sync_status',
};

export type SyncStatus = 'online' | 'offline' | 'syncing' | 'error';

export interface CachedData<T> {
  data: T;
  timestamp: number;
  userId?: string;
}

export interface SyncInfo {
  lastSync: number | null;
  status: SyncStatus;
  error?: string;
}

export const SupabaseCache = {
  async setAssets(assets: Asset[], userId?: string): Promise<void> {
    const cached: CachedData<Asset[]> = {
      data: assets,
      timestamp: Date.now(),
      userId,
    };
    await AsyncStorage.setItem(CACHE_KEYS.ASSETS, safeJsonStringify(cached, '{}'));
  },

  async getAssets(): Promise<CachedData<Asset[]> | null> {
    try {
      const cached = await AsyncStorage.getItem(CACHE_KEYS.ASSETS);
      return safeJsonParse(cached, null);
    } catch (error) {
      console.error('Error getting cached assets:', error);
      return null;
    }
  },

  async setMeasurements(measurements: FuelMeasurement[], userId?: string): Promise<void> {
    const cached: CachedData<FuelMeasurement[]> = {
      data: measurements,
      timestamp: Date.now(),
      userId,
    };
    await AsyncStorage.setItem(CACHE_KEYS.MEASUREMENTS, safeJsonStringify(cached, '{}'));
  },

  async getMeasurements(): Promise<CachedData<FuelMeasurement[]> | null> {
    try {
      const cached = await AsyncStorage.getItem(CACHE_KEYS.MEASUREMENTS);
      return safeJsonParse(cached, null);
    } catch (error) {
      console.error('Error getting cached measurements:', error);
      return null;
    }
  },

  async setSettings(settings: UserSettings, userId?: string): Promise<void> {
    const cached: CachedData<UserSettings> = {
      data: settings,
      timestamp: Date.now(),
      userId,
    };
    await AsyncStorage.setItem(CACHE_KEYS.SETTINGS, safeJsonStringify(cached, '{}'));
  },

  async getSettings(): Promise<CachedData<UserSettings> | null> {
    try {
      const cached = await AsyncStorage.getItem(CACHE_KEYS.SETTINGS);
      return safeJsonParse(cached, null);
    } catch (error) {
      console.error('Error getting cached settings:', error);
      return null;
    }
  },

  async setSyncInfo(info: SyncInfo): Promise<void> {
    await AsyncStorage.setItem(CACHE_KEYS.LAST_SYNC, safeJsonStringify(info, '{}'));
  },

  async getSyncInfo(): Promise<SyncInfo> {
    try {
      const info = await AsyncStorage.getItem(CACHE_KEYS.LAST_SYNC);
      return safeJsonParse(info, { lastSync: null, status: 'offline' as SyncStatus });
    } catch (error) {
      console.error('Error getting sync info:', error);
      return { lastSync: null, status: 'offline' };
    }
  },

  async updateSyncStatus(status: SyncStatus, error?: string): Promise<void> {
    const currentInfo = await this.getSyncInfo();
    await this.setSyncInfo({
      ...currentInfo,
      status,
      error,
      lastSync: status === 'online' ? Date.now() : currentInfo.lastSync,
    });
  },

  async clearCache(userId?: string): Promise<void> {
    const keys = Object.values(CACHE_KEYS);
    if (userId) {
      const cachedAssets = await this.getAssets();
      const cachedMeasurements = await this.getMeasurements();
      const cachedSettings = await this.getSettings();

      if (cachedAssets?.userId === userId) {
        await AsyncStorage.removeItem(CACHE_KEYS.ASSETS);
      }
      if (cachedMeasurements?.userId === userId) {
        await AsyncStorage.removeItem(CACHE_KEYS.MEASUREMENTS);
      }
      if (cachedSettings?.userId === userId) {
        await AsyncStorage.removeItem(CACHE_KEYS.SETTINGS);
      }
    } else {
      await AsyncStorage.multiRemove(keys);
    }
  },

  async getCacheAge(): Promise<number | null> {
    const syncInfo = await this.getSyncInfo();
    if (!syncInfo.lastSync) return null;
    return Date.now() - syncInfo.lastSync;
  },

  async isCacheStale(maxAge: number = 24 * 60 * 60 * 1000): Promise<boolean> {
    const age = await this.getCacheAge();
    return age === null || age > maxAge;
  },

  async mergeMeasurements(
    supabaseMeasurements: FuelMeasurement[],
    localMeasurements: FuelMeasurement[]
  ): Promise<FuelMeasurement[]> {
    const measurementMap = new Map<string, FuelMeasurement>();

    for (const measurement of supabaseMeasurements) {
      measurementMap.set(measurement.id, measurement);
    }

    for (const measurement of localMeasurements) {
      const existing = measurementMap.get(measurement.id);
      if (!existing || measurement.updatedAt > existing.updatedAt) {
        measurementMap.set(measurement.id, measurement);
      }
    }

    return Array.from(measurementMap.values()).sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  },

  async mergeAssets(supabaseAssets: Asset[], localAssets: Asset[]): Promise<Asset[]> {
    const assetMap = new Map<string, Asset>();

    for (const asset of supabaseAssets) {
      assetMap.set(asset.id, asset);
    }

    for (const asset of localAssets) {
      const existing = assetMap.get(asset.id);
      if (!existing || asset.updatedAt > existing.updatedAt) {
        assetMap.set(asset.id, asset);
      }
    }

    return Array.from(assetMap.values()).sort(
      (a, b) => a.name.localeCompare(b.name)
    );
  },
};
