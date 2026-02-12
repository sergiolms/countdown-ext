/**
 * StorageManager - Abstraction layer for chrome.storage.local
 * Centralizes all storage access with validation and defaults
 */
class StorageManager {
  static KEYS = {
    EVENTS: 'countdown_events',
    SETTINGS: 'countdown_settings'
  };

  /**
   * Get all saved events
   * @returns {Promise<Array>}
   */
  static async getEvents() {
    try {
      const result = await chrome.storage.local.get(this.KEYS.EVENTS);
      return result[this.KEYS.EVENTS] || [];
    } catch (error) {
      console.error('Error getting events:', error);
      return [];
    }
  }

  /**
   * Save events to storage
   * @param {Array} events - Array of events
   * @returns {Promise<void>}
   */
  static async saveEvents(events) {
    try {
      await chrome.storage.local.set({
        [this.KEYS.EVENTS]: events
      });
    } catch (error) {
      console.error('Error saving events:', error);
      throw error;
    }
  }

  /**
   * Get saved settings
   * @returns {Promise<Object>}
   */
  static async getSettings() {
    try {
      const result = await chrome.storage.local.get(this.KEYS.SETTINGS);
      return result[this.KEYS.SETTINGS] || this.getDefaultSettings();
    } catch (error) {
      console.error('Error getting settings:', error);
      return this.getDefaultSettings();
    }
  }

  /**
   * Save settings
   * @param {Object} settings
   * @returns {Promise<void>}
   */
  static async saveSettings(settings) {
    try {
      await chrome.storage.local.set({
        [this.KEYS.SETTINGS]: settings
      });
    } catch (error) {
      console.error('Error saving settings:', error);
      throw error;
    }
  }

  /**
   * Default settings configuration
   * @returns {Object}
   */
  static getDefaultSettings() {
    return {
      theme: 'light',
      defaultUnit: 'days',
      autoSwitchUnits: true,
      switchThreshold: 2,
      badgeEnabled: true
    };
  }

  /**
   * Listen to storage changes
   * @param {Function} callback
   */
  static onChange(callback) {
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === 'local') {
        callback(changes);
      }
    });
  }

  /**
   * Clear all data (useful for debugging)
   * @returns {Promise<void>}
   */
  static async clear() {
    try {
      await chrome.storage.local.clear();
    } catch (error) {
      console.error('Error clearing storage:', error);
      throw error;
    }
  }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = StorageManager;
}
