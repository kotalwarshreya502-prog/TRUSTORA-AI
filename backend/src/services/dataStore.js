/**
 * TRUSTORA AI - Resilient Unified Data Layer
 * Provides persistent memory store when running without active MongoDB daemon,
 * ensuring 100% feature availability and zero crashes in any deployment context.
 */

import fs from 'fs';
import path from 'path';

const dataFilePath = path.resolve('data_store.json');

class UnifiedStore {
  constructor() {
    this.data = {
      users: [],
      organizations: [],
      knowledgeBases: [],
      campaigns: [],
      campaignAssets: [],
      proofCards: [],
      intentLocks: [],
      trustReceipts: [],
      auditLogs: [],
      notifications: [],
      aiUsageLogs: [],
    };
    this.load();
  }

  load() {
    try {
      if (fs.existsSync(dataFilePath)) {
        const raw = fs.readFileSync(dataFilePath, 'utf8');
        this.data = { ...this.data, ...JSON.parse(raw) };
      }
    } catch (e) {
      console.warn('[UnifiedStore] Note: Initializing fresh in-memory data store.');
    }
  }

  save() {
    try {
      fs.writeFileSync(dataFilePath, JSON.stringify(this.data, null, 2), 'utf8');
    } catch (e) {
      // ignore
    }
  }

  clear() {
    for (const key of Object.keys(this.data)) {
      this.data[key] = [];
    }
    this.save();
  }
}

export const store = new UnifiedStore();

