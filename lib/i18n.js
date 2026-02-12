/**
 * I18n Helper - Utilities for Chrome i18n
 * Uses native chrome.i18n API for automatic locale detection
 */
class I18n {
  /**
   * Initialize i18n for the current page
   * Automatically replaces all elements with data-i18n attributes
   */
  static init() {
    // Replace text content
    document.querySelectorAll('[data-i18n]').forEach(element => {
      const key = element.getAttribute('data-i18n');
      const message = chrome.i18n.getMessage(key);
      if (message) {
        element.textContent = message;
      }
    });

    // Replace placeholders
    document.querySelectorAll('[data-i18n-placeholder]').forEach(element => {
      const key = element.getAttribute('data-i18n-placeholder');
      const message = chrome.i18n.getMessage(key);
      if (message) {
        element.placeholder = message;
      }
    });

    // Replace titles/tooltips
    document.querySelectorAll('[data-i18n-title]').forEach(element => {
      const key = element.getAttribute('data-i18n-title');
      const message = chrome.i18n.getMessage(key);
      if (message) {
        element.title = message;
      }
    });
  }

  /**
   * Get a localized message
   * @param {string} key - Message key
   * @param {string|string[]} substitutions - Optional substitutions
   * @returns {string}
   */
  static t(key, substitutions) {
    return chrome.i18n.getMessage(key, substitutions) || key;
  }

  /**
   * Get current locale (e.g., 'es', 'en', 'en_US')
   * @returns {string}
   */
  static getLocale() {
    return chrome.i18n.getUILanguage();
  }
}
