/**
 * EventManager - Events CRUD
 * Manages all countdown event operations
 */
class EventManager {
  /**
   * Generate unique ID for events
   * @returns {string}
   */
  static generateId() {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Create a new event
   * @param {Object} eventData - Event data
   * @returns {Promise<Object>} Created event
   */
  static async createEvent(eventData) {
    const events = await StorageManager.getEvents();

    const newEvent = {
      id: this.generateId(),
      title: eventData.title || 'Evento sin nombre',
      targetDate: eventData.targetDate,
      createdAt: new Date().toISOString(),
      units: {
        primary: eventData.units?.primary || 'days',
        autoSwitch: eventData.units?.autoSwitch !== undefined
          ? eventData.units.autoSwitch
          : true,
        switchThreshold: eventData.units?.switchThreshold || 2
      },
      color: eventData.color || '#4CAF50',
      enabled: eventData.enabled !== undefined ? eventData.enabled : true
    };

    events.push(newEvent);
    await StorageManager.saveEvents(events);

    return newEvent;
  }

  /**
   * Get all events
   * @returns {Promise<Array>}
   */
  static async getAllEvents() {
    return await StorageManager.getEvents();
  }

  /**
   * Get event by ID
   * @param {string} id
   * @returns {Promise<Object|null>}
   */
  static async getEventById(id) {
    const events = await StorageManager.getEvents();
    return events.find(event => event.id === id) || null;
  }

  /**
   * Update an existing event
   * @param {string} id
   * @param {Object} updates
   * @returns {Promise<Object|null>}
   */
  static async updateEvent(id, updates) {
    const events = await StorageManager.getEvents();
    const index = events.findIndex(event => event.id === id);

    if (index === -1) {
      return null;
    }

    events[index] = {
      ...events[index],
      ...updates,
      id: events[index].id, // Preserve ID
      createdAt: events[index].createdAt // Preserve creation date
    };

    await StorageManager.saveEvents(events);
    return events[index];
  }

  /**
   * Delete an event
   * @param {string} id
   * @returns {Promise<boolean>}
   */
  static async deleteEvent(id) {
    const events = await StorageManager.getEvents();
    const filteredEvents = events.filter(event => event.id !== id);

    if (filteredEvents.length === events.length) {
      return false; // Event not found
    }

    await StorageManager.saveEvents(filteredEvents);
    return true;
  }

  /**
   * Get closest event (for badge)
   * @returns {Promise<Object|null>}
   */
  static async getClosestEvent() {
    const events = await StorageManager.getEvents();

    if (events.length === 0) {
      return null;
    }

    // Filter enabled and non-expired events
    const activeEvents = events.filter(event => {
      if (!event.enabled) return false;
      const timeDiff = TimeUtils.getTimeDifference(event.targetDate);
      return !timeDiff.expired;
    });

    if (activeEvents.length === 0) {
      return null;
    }

    // Sort by closest date
    activeEvents.sort((a, b) => {
      return new Date(a.targetDate) - new Date(b.targetDate);
    });

    return activeEvents[0];
  }

  /**
   * Get events sorted by date
   * @param {boolean} ascending - true for ascending, false for descending
   * @returns {Promise<Array>}
   */
  static async getEventsSorted(ascending = true) {
    const events = await StorageManager.getEvents();

    return events.sort((a, b) => {
      const dateA = new Date(a.targetDate);
      const dateB = new Date(b.targetDate);
      return ascending ? dateA - dateB : dateB - dateA;
    });
  }

  /**
   * Get only active events (not expired)
   * @returns {Promise<Array>}
   */
  static async getActiveEvents() {
    const events = await StorageManager.getEvents();

    return events.filter(event => {
      if (!event.enabled) return false;
      const timeDiff = TimeUtils.getTimeDifference(event.targetDate);
      return !timeDiff.expired;
    });
  }

  /**
   * Get only expired events
   * @returns {Promise<Array>}
   */
  static async getExpiredEvents() {
    const events = await StorageManager.getEvents();

    return events.filter(event => {
      const timeDiff = TimeUtils.getTimeDifference(event.targetDate);
      return timeDiff.expired;
    });
  }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = EventManager;
}
