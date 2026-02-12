/**
 * TimeUtils - Time calculation utilities
 * All reusable time calculation logic
 */
class TimeUtils {
  static UNITS = {
    SECONDS: 'seconds',
    MINUTES: 'minutes',
    HOURS: 'hours',
    DAYS: 'days'
  };

  static THRESHOLDS = {
    HOURS_TO_MINUTES: 2,    // Switch to minutes when < 2 hours remain
    DAYS_TO_HOURS: 2,       // Switch to hours when < 2 days remain
    MINUTES_TO_SECONDS: 2   // Switch to seconds when < 2 minutes remain
  };

  /**
   * Calculate time difference to target date
   * @param {string|Date} targetDate - Target date
   * @returns {Object} Object with days, hours, minutes, seconds and totals
   */
  static getTimeDifference(targetDate) {
    const target = new Date(targetDate);
    const now = new Date();
    const diffMs = target - now;

    // If already expired
    if (diffMs <= 0) {
      return {
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
        totalSeconds: 0,
        totalMinutes: 0,
        totalHours: 0,
        totalDays: 0,
        expired: true
      };
    }

    const totalSeconds = Math.floor(diffMs / 1000);
    const totalMinutes = Math.floor(totalSeconds / 60);
    const totalHours = Math.floor(totalMinutes / 60);
    const totalDays = Math.floor(totalHours / 24);

    return {
      days: totalDays,
      hours: totalHours % 24,
      minutes: totalMinutes % 60,
      seconds: totalSeconds % 60,
      totalSeconds,
      totalMinutes,
      totalHours,
      totalDays,
      expired: false
    };
  }

  /**
   * Determine best unit to display based on event and remaining time
   * @param {Object} event - Event with units configuration
   * @param {Object} timeDiff - Calculated time difference
   * @returns {string} Optimal unit ('days'|'hours'|'minutes'|'seconds')
   */
  static getBestUnit(event, timeDiff) {
    // If no auto-switch, use primary unit
    if (!event.units?.autoSwitch) {
      return event.units?.primary || this.UNITS.DAYS;
    }

    // Auto-switch logic
    if (timeDiff.totalDays >= this.THRESHOLDS.DAYS_TO_HOURS) {
      return this.UNITS.DAYS;
    } else if (timeDiff.totalHours >= this.THRESHOLDS.HOURS_TO_MINUTES) {
      return this.UNITS.HOURS;
    } else if (timeDiff.totalMinutes >= this.THRESHOLDS.MINUTES_TO_SECONDS) {
      return this.UNITS.MINUTES;
    } else {
      return this.UNITS.SECONDS;
    }
  }

  /**
   * Get numeric value in specified unit
   * @param {Object} timeDiff - Time difference
   * @param {string} unit - Desired unit
   * @returns {number}
   */
  static getValueInUnit(timeDiff, unit) {
    switch (unit) {
      case this.UNITS.DAYS:
        return timeDiff.totalDays;
      case this.UNITS.HOURS:
        return timeDiff.totalHours;
      case this.UNITS.MINUTES:
        return timeDiff.totalMinutes;
      case this.UNITS.SECONDS:
        return timeDiff.totalSeconds;
      default:
        return timeDiff.totalDays;
    }
  }

  /**
   * Format value for badge display
   * @param {number} value - Numeric value
   * @param {string} unit - Unit
   * @returns {string} Badge format (e.g.: "15d", "3h", "999+")
   */
  static formatForBadge(value, unit) {
    // Maximum 4 characters
    if (value > 999) {
      return '999+';
    }

    const unitChar = {
      [this.UNITS.DAYS]: 'd',
      [this.UNITS.HOURS]: 'h',
      [this.UNITS.MINUTES]: 'm',
      [this.UNITS.SECONDS]: 's'
    };

    return `${value}${unitChar[unit] || 'd'}`;
  }

  /**
   * Format unit name for display
   * @param {string} unit - Unit
   * @param {number} value - Value (for pluralization)
   * @returns {string}
   */
  static formatUnitName(unit, value) {
    // Use i18n if available, otherwise fallback to Spanish
    if (typeof I18n !== 'undefined') {
      const keys = {
        [this.UNITS.DAYS]: value === 1 ? 'unitDay' : 'unitDaysPlural',
        [this.UNITS.HOURS]: value === 1 ? 'unitHour' : 'unitHoursPlural',
        [this.UNITS.MINUTES]: value === 1 ? 'unitMinute' : 'unitMinutesPlural',
        [this.UNITS.SECONDS]: value === 1 ? 'unitSecond' : 'unitSecondsPlural'
      };
      return I18n.t(keys[unit]) || I18n.t('unitDaysPlural');
    }

    // Fallback to Spanish
    const names = {
      [this.UNITS.DAYS]: value === 1 ? 'día' : 'días',
      [this.UNITS.HOURS]: value === 1 ? 'hora' : 'horas',
      [this.UNITS.MINUTES]: value === 1 ? 'minuto' : 'minutos',
      [this.UNITS.SECONDS]: value === 1 ? 'segundo' : 'segundos'
    };

    return names[unit] || 'días';
  }

  /**
   * Validate if date is valid and in the future
   * @param {string|Date} date
   * @returns {boolean}
   */
  static isValidFutureDate(date) {
    const targetDate = new Date(date);
    const now = new Date();
    return targetDate instanceof Date && !isNaN(targetDate) && targetDate > now;
  }

  /**
   * Format date for datetime-local input
   * @param {Date} date
   * @returns {string}
   */
  static formatDatetimeLocal(date) {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');

    return `${year}-${month}-${day}T${hours}:${minutes}`;
  }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = TimeUtils;
}
