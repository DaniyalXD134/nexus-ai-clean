import { HistoryItem, ToolType } from "../types";

const HISTORY_KEY = 'nexus_history';

export const historyService = {
  saveItem: (type: ToolType, title: string, data: any) => {
    const item: HistoryItem = {
      id: Date.now().toString(),
      type,
      title,
      data,
      timestamp: Date.now()
    };
    
    const existing = historyService.getItems();
    const updated = [item, ...existing].slice(0, 50); // Keep last 50 items
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    return item;
  },

  getItems: (type?: ToolType): HistoryItem[] => {
    try {
      const stored = localStorage.getItem(HISTORY_KEY);
      if (!stored) return [];
      const parsed = JSON.parse(stored) as HistoryItem[];
      
      if (type) {
        return parsed.filter(item => item.type === type);
      }
      return parsed;
    } catch (e) {
      console.error("Failed to parse history", e);
      return [];
    }
  },

  clearHistory: (type?: ToolType) => {
    if (type) {
      const existing = historyService.getItems();
      const kept = existing.filter(item => item.type !== type);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(kept));
    } else {
      localStorage.removeItem(HISTORY_KEY);
    }
  }
};