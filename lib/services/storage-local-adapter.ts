/**
 * Local AsyncStorage adapter implementing IStorageProvider interface
 */

import type { Asset, FuelMeasurement, AppSettings } from "../types";
import type { IStorageProvider } from "./storage-interface";
import * as LocalStorage from "../storage-multi";

/**
 * Adapter that wraps local AsyncStorage functions
 */
export class LocalStorageAdapter implements IStorageProvider {
  async loadAssets(): Promise<Asset[]> {
    return LocalStorage.loadAssets();
  }

  async saveAssets(assets: Asset[]): Promise<void> {
    return LocalStorage.saveAssets(assets);
  }

  async addAsset(asset: Asset): Promise<void> {
    return LocalStorage.addAsset(asset);
  }

  async updateAsset(asset: Asset): Promise<void> {
    return LocalStorage.updateAsset(asset);
  }

  async deleteAsset(assetId: string): Promise<void> {
    return LocalStorage.deleteAsset(assetId);
  }

  async loadMeasurements(): Promise<FuelMeasurement[]> {
    return LocalStorage.loadMeasurements();
  }

  async saveMeasurements(measurements: FuelMeasurement[]): Promise<void> {
    return LocalStorage.saveMeasurements(measurements);
  }

  async addMeasurement(measurement: FuelMeasurement): Promise<void> {
    return LocalStorage.addMeasurement(measurement);
  }

  async updateMeasurement(measurement: FuelMeasurement): Promise<void> {
    return LocalStorage.updateMeasurement(measurement);
  }

  async deleteMeasurement(measurementId: string): Promise<void> {
    return LocalStorage.deleteMeasurement(measurementId);
  }

  async loadSettings(): Promise<AppSettings> {
    return LocalStorage.loadSettings();
  }

  async saveSettings(settings: AppSettings): Promise<void> {
    return LocalStorage.saveSettings(settings);
  }

  async clearAll(): Promise<void> {
    return LocalStorage.clearAll();
  }

  getName(): string {
    return "AsyncStorage (Local)";
  }

  async isOnline(): Promise<boolean> {
    // Local storage is always "online" (available)
    return true;
  }
}
