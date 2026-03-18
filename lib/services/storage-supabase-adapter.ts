/**
 * Supabase storage adapter implementing IStorageProvider interface
 */

import type { Asset, FuelMeasurement, AppSettings } from "../types";
import type { IStorageProvider } from "./storage-interface";
import * as SupabaseStorage from "../storage-supabase";

/**
 * Adapter that wraps Supabase storage functions
 */
export class SupabaseStorageAdapter implements IStorageProvider {
  async loadAssets(): Promise<Asset[]> {
    return SupabaseStorage.loadAssets();
  }

  async saveAssets(assets: Asset[]): Promise<void> {
    return SupabaseStorage.saveAssets(assets);
  }

  async addAsset(asset: Asset): Promise<void> {
    return SupabaseStorage.addAsset(asset);
  }

  async updateAsset(asset: Asset): Promise<void> {
    return SupabaseStorage.updateAsset(asset);
  }

  async deleteAsset(assetId: string): Promise<void> {
    return SupabaseStorage.deleteAsset(assetId);
  }

  async loadMeasurements(): Promise<FuelMeasurement[]> {
    return SupabaseStorage.loadMeasurements();
  }

  async saveMeasurements(measurements: FuelMeasurement[]): Promise<void> {
    return SupabaseStorage.saveMeasurements(measurements);
  }

  async addMeasurement(measurement: FuelMeasurement): Promise<void> {
    return SupabaseStorage.addMeasurement(measurement);
  }

  async updateMeasurement(measurement: FuelMeasurement): Promise<void> {
    return SupabaseStorage.updateMeasurement(measurement);
  }

  async deleteMeasurement(measurementId: string): Promise<void> {
    return SupabaseStorage.deleteMeasurement(measurementId);
  }

  async loadSettings(): Promise<AppSettings> {
    return SupabaseStorage.loadSettings();
  }

  async saveSettings(settings: AppSettings): Promise<void> {
    return SupabaseStorage.saveSettings(settings);
  }

  async clearAll(): Promise<void> {
    return SupabaseStorage.clearAll();
  }

  getName(): string {
    return "Supabase";
  }

  async isOnline(): Promise<boolean> {
    // Check if Supabase client is available and can connect
    try {
      await SupabaseStorage.loadSettings();
      return true;
    } catch {
      return false;
    }
  }
}
