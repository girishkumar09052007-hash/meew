/**
 * Storage Manager
 * 
 * Handles persistence and loading of settings and blocklist from JSON file.
 * Stores data in the user's application data directory.
 * 
 * Requirements: 13.1, 13.2, 13.3, 13.4, 13.5, 16.4, 17.4
 */

import fs from 'fs/promises';
import path from 'path';
import { app } from 'electron';
import type { BlocklistEntry, Settings } from '../types';

/**
 * Default settings used when no settings file exists or file is corrupted
 */
const DEFAULT_SETTINGS: Settings = {
  masterSwitchEnabled: true,
  blocklist: [],
  cooldownDuration: 15 * 60 * 1000,  // 15 minutes
  startOnBoot: false
};

/**
 * StorageManager class
 * 
 * Manages persistence of application settings and blocklist to a JSON file
 * in the user's application data directory.
 */
export class StorageManager {
  private settingsPath: string;
  private settings: Settings | null = null;
  
  constructor() {
    const userDataPath = app.getPath('userData');
    this.settingsPath = path.join(userDataPath, 'settings.json');
  }
  
  /**
   * Load settings from disk (or create with defaults)
   * 
   * If the settings file doesn't exist, creates a new file with default values.
   * If the file is corrupted, logs a warning and uses default values.
   * 
   * @returns Promise resolving to loaded or default settings
   * 
   * Requirements: 13.3, 13.5
   */
  async load(): Promise<Settings> {
    try {
      const data = await fs.readFile(this.settingsPath, 'utf-8');
      this.settings = JSON.parse(data);
      console.log('[StorageManager] Settings loaded from', this.settingsPath);
      return this.settings!;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        // File doesn't exist, create with defaults
        console.log('[StorageManager] No settings file found, creating defaults');
        this.settings = { ...DEFAULT_SETTINGS };
        await this.save();
        return this.settings;
      }
      
      // Corrupted file or other error
      console.error('[StorageManager] Failed to load settings:', error);
      console.warn('[StorageManager] Using defaults due to corrupted file');
      this.settings = { ...DEFAULT_SETTINGS };
      await this.save();
      return this.settings;
    }
  }
  
  /**
   * Get current settings (loads if not cached)
   * 
   * @returns Promise resolving to current settings
   * 
   * Requirements: 13.1, 13.2
   */
  async getSettings(): Promise<Settings> {
    if (!this.settings) {
      await this.load();
    }
    return this.settings!;
  }
  
  /**
   * Save settings to disk
   * 
   * Writes settings to JSON file with pretty formatting.
   * 
   * @throws Error if save operation fails
   * 
   * Requirements: 13.4
   */
  async save(): Promise<void> {
    if (!this.settings) {
      throw new Error('No settings to save');
    }
    
    try {
      const data = JSON.stringify(this.settings, null, 2);
      await fs.writeFile(this.settingsPath, data, 'utf-8');
      console.log('[StorageManager] Settings saved to', this.settingsPath);
    } catch (error) {
      console.error('[StorageManager] Failed to save settings:', error);
      throw error;
    }
  }
  
  /**
   * Update settings and save immediately
   * 
   * Merges provided updates with current settings and persists to disk.
   * 
   * @param updates - Partial settings object with values to update
   * 
   * Requirements: 13.4
   */
  async updateSettings(updates: Partial<Settings>): Promise<void> {
    if (!this.settings) {
      await this.load();
    }
    
    this.settings = { ...this.settings!, ...updates };
    await this.save();
  }
  
  /**
   * Add blocklist entry
   * 
   * Validates that the executable name is not a duplicate before adding.
   * Generates a unique ID for the entry.
   * 
   * @param entry - Blocklist entry without ID
   * @returns Promise resolving to the created entry with ID
   * @throws Error if executable name already exists in blocklist
   * 
   * Requirements: 9.3, 9.4, 9.5
   */
  async addBlocklistEntry(entry: Omit<BlocklistEntry, 'id'>): Promise<BlocklistEntry> {
    if (!this.settings) {
      await this.load();
    }
    
    // Check for duplicate executable name (case-insensitive)
    const duplicate = this.settings!.blocklist.find(
      e => e.executableName.toLowerCase() === entry.executableName.toLowerCase()
    );
    if (duplicate) {
      throw new Error(`Application "${entry.executableName}" is already in the blocklist`);
    }
    
    const newEntry: BlocklistEntry = {
      ...entry,
      id: this.generateId()
    };
    
    this.settings!.blocklist.push(newEntry);
    await this.save();
    
    console.log('[StorageManager] Added blocklist entry:', newEntry.label);
    return newEntry;
  }
  
  /**
   * Remove blocklist entry by ID
   * 
   * @param id - Unique identifier of the entry to remove
   * 
   * Requirements: 9.6
   */
  async removeBlocklistEntry(id: string): Promise<void> {
    if (!this.settings) {
      await this.load();
    }
    
    const beforeLength = this.settings!.blocklist.length;
    this.settings!.blocklist = this.settings!.blocklist.filter(e => e.id !== id);
    
    if (this.settings!.blocklist.length < beforeLength) {
      await this.save();
      console.log('[StorageManager] Removed blocklist entry with ID:', id);
    }
  }
  
  /**
   * Toggle blocklist entry enabled state
   * 
   * @param id - Unique identifier of the entry to toggle
   * 
   * Requirements: 9.7
   */
  async toggleBlocklistEntry(id: string): Promise<void> {
    if (!this.settings) {
      await this.load();
    }
    
    const entry = this.settings!.blocklist.find(e => e.id === id);
    if (entry) {
      entry.enabled = !entry.enabled;
      await this.save();
      console.log('[StorageManager] Toggled blocklist entry:', entry.label, 'enabled:', entry.enabled);
    }
  }
  
  /**
   * Generate unique ID for blocklist entries
   * 
   * Uses timestamp + random string for uniqueness.
   * 
   * @returns Unique identifier string
   */
  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}
