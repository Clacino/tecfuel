/**
 * Storage interface for abstracting different storage backends
 * Allows switching between AsyncStorage, Supabase, or other providers
 */

import type { Asset, FuelMeasurement, AppSettings } from "../types";

/**
 * Common interface for all storage providers
 */
export interface IStorageProvider {
  // Asset operations
  loadAssets(): Promise<Asset[]>;
  saveAssets(assets: Asset[]): Promise<void>;
  addAsset(asset: Asset): Promise<void>;
  updateAsset(asset: Asset): Promise<void>;
  deleteAsset(assetId: string): Promise<void>;

  // Measurement operations
  loadMeasurements(): Promise<FuelMeasurement[]>;
  saveMeasurements(measurements: FuelMeasurement[]): Promise<void>;
  addMeasurement(measurement: FuelMeasurement): Promise<void>;
  updateMeasurement(measurement: FuelMeasurement): Promise<void>;
  deleteMeasurement(measurementId: string): Promise<void>;

  // Settings operations
  loadSettings(): Promise<AppSettings>;
  saveSettings(settings: AppSettings): Promise<void>;

  // Utility operations
  clearAll(): Promise<void>;
  getName(): string;
  isOnline(): Promise<boolean>;
}

/**
 * Storage provider factory
 */
export class StorageProviderFactory {
  private static instance: IStorageProvider | null = null;

  /**
   * Sets the active storage provider
   */
  static setProvider(provider: IStorageProvider): void {
    this.instance = provider;
  }

  /**
   * Gets the active storage provider
   * Throws error if no provider is set
   */
  static getProvider(): IStorageProvider {
    if (!this.instance) {
      throw new Error("Storage provider not initialized. Call StorageProviderFactory.setProvider() first.");
    }
    return this.instance;
  }

  /**
   * Checks if a provider is set
   */
  static hasProvider(): boolean {
    return this.instance !== null;
  }
}
