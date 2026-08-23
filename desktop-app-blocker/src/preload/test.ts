/**
 * Preload script for test window
 */

import { contextBridge } from 'electron';

// Expose a simple API to verify preload works
contextBridge.exposeInMainWorld('electronAPI', {
  platform: process.platform,
  version: process.versions.electron
});
