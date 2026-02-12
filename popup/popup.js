/**
 * PopupController - Main controller for the popup UI
 * Handles event rendering, form management, and countdown updates
 */
class PopupController {
  constructor() {
    this.currentMode = 'view';
    this.updateInterval = null;

    this.init();
  }

  /**
   * Initialize the popup controller
   */
  async init() {
    this.cacheElements();
    this.setupEventListeners();
    await this.renderEvents();
    this.startCountdownUpdates();
  }

  /**
   * Cache DOM elements for better performance
   */
  cacheElements() {
    this.elements = {
      viewContainer: document.getElementById('viewContainer'),
      editContainer: document.getElementById('editContainer'),
      eventsList: document.getElementById('eventsList'),
      emptyState: document.getElementById('emptyState'),
      addEventBtn: document.getElementById('addEventBtn'),
      eventForm: document.getElementById('eventForm'),
      cancelBtn: document.getElementById('cancelBtn')
    };
  }

  /**
   * Setup all event listeners
   */
  setupEventListeners() {
    // Add event button
    this.elements.addEventBtn.addEventListener('click', () => this.switchMode('edit'));

    // Form submission
    this.elements.eventForm.addEventListener('submit', (e) => this.handleFormSubmit(e));

    // Cancel button
    this.elements.cancelBtn.addEventListener('click', () => this.handleCancel());

    // Display level slider - update preview and gradient
    const displaySlider = document.getElementById('displayLevel');
    displaySlider.addEventListener('input', () => {
      this.updateSliderGradient();
      this.updatePreview();
    });

    // Listen to storage changes (sync between tabs/windows)
    StorageManager.onChange(() => {
      this.renderEvents();
    });
  }

  /**
   * Switch between view and edit modes
   */
  switchMode(mode, eventId = null) {
    this.currentMode = mode;
    this.editingEventId = eventId;

    if (mode === 'view') {
      this.elements.viewContainer.classList.remove('hidden');
      this.elements.editContainer.classList.add('hidden');
      this.elements.eventForm.reset();
    } else {
      this.elements.viewContainer.classList.add('hidden');
      this.elements.editContainer.classList.remove('hidden');

      // Set minimum date to now
      const now = new Date();
      const minDate = TimeUtils.formatDatetimeLocal(now);
      document.getElementById('eventDate').min = minDate;

      // If editing an existing event, populate form
      if (eventId) {
        this.populateFormForEdit(eventId);
      } else {
        // Initialize slider gradient for new events
        this.updateSliderGradient();
      }
    }
  }

  /**
   * Render all events in the list
   */
  async renderEvents() {
    const events = await EventManager.getEventsSorted(true);

    if (events.length === 0) {
      this.elements.eventsList.innerHTML = '';
      this.elements.emptyState.classList.remove('hidden');
      return;
    }

    this.elements.emptyState.classList.add('hidden');

    // Render event cards
    const cardsHTML = events.map(event => this.createEventCard(event)).join('');
    this.elements.eventsList.innerHTML = cardsHTML;

    // Add event listeners for each card
    events.forEach(event => {
      const deleteBtn = document.querySelector(`[data-delete-id="${event.id}"]`);
      const editBtn = document.querySelector(`[data-edit-id="${event.id}"]`);

      if (deleteBtn) {
        deleteBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.handleDelete(event.id);
        });
      }

      if (editBtn) {
        editBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.handleEdit(event.id);
        });
      }
    });
  }

  /**
   * Create HTML for a single event card
   */
  createEventCard(event) {
    const timeDiff = TimeUtils.getTimeDifference(event.targetDate);
    const isExpired = timeDiff.expired;
    const displayUnits = event.displayUnits || { days: true, hours: true, minutes: true, seconds: true };

    const unitsHTML = this.createMultiUnitDisplay(timeDiff, displayUnits, event.color);

    return `
      <div class="event-card ${isExpired ? 'expired' : ''}" data-event-id="${event.id}">
        <div class="event-header">
          <h3 class="event-title">${this.escapeHtml(event.title)}</h3>
          <div class="event-actions">
            <button type="button" class="event-edit" data-edit-id="${event.id}" title="${I18n.t('edit')}">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
              </svg>
            </button>
            <button type="button" class="event-delete" data-delete-id="${event.id}" title="${I18n.t('delete')}">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              </svg>
            </button>
          </div>
        </div>
        <div class="countdown">
          ${unitsHTML}
        </div>
      </div>
    `;
  }

  /**
   * Create multi-unit display (days + hours + minutes + seconds)
   */
  createMultiUnitDisplay(timeDiff, displayUnits, color = '#4CAF50') {
    const units = [];

    if (displayUnits.days) {
      units.push({
        type: 'days',
        value: timeDiff.days,
        label: TimeUtils.formatUnitName('days', timeDiff.days),
        hideIfZero: true
      });
    }

    if (displayUnits.hours) {
      units.push({
        type: 'hours',
        value: timeDiff.hours,
        label: TimeUtils.formatUnitName('hours', timeDiff.hours),
        hideIfZero: true
      });
    }

    if (displayUnits.minutes) {
      units.push({
        type: 'minutes',
        value: timeDiff.minutes,
        label: TimeUtils.formatUnitName('minutes', timeDiff.minutes),
        hideIfZero: true
      });
    }

    if (displayUnits.seconds) {
      units.push({
        type: 'seconds',
        value: timeDiff.seconds,
        label: TimeUtils.formatUnitName('seconds', timeDiff.seconds),
        hideIfZero: false // Never hide seconds
      });
    }

    // Filter out units with value 00 (except seconds)
    const visibleUnits = units.filter(unit => !unit.hideIfZero || unit.value > 0);

    // If all units are hidden, show at least seconds
    if (visibleUnits.length === 0 && units.length > 0) {
      const secondsUnit = units.find(u => u.type === 'seconds');
      if (secondsUnit) {
        visibleUnits.push(secondsUnit);
      }
    }

    return visibleUnits.map((unit, index) => `
      ${index > 0 ? '<span class="countdown-separator">:</span>' : ''}
      <div class="countdown-unit-group" data-unit-type="${unit.type}">
        ${this.createDigitDisplay(unit.value, color)}
        <span class="countdown-unit">${unit.label}</span>
      </div>
    `).join('');
  }

  /**
   * Create digit display with flip animation structure
   */
  createDigitDisplay(value, color = '#4CAF50') {
    const digits = String(value).padStart(2, '0').split('');

    const digitHTML = digits.map((digit, index) => `
      <span class="countdown-digit" data-digit-index="${index}">
        <span class="digit-card" style="background: linear-gradient(135deg, ${color}, ${this.darkenColor(color, 10)})">
          ${digit}
        </span>
      </span>
    `).join('');

    return `<div class="countdown-value">${digitHTML}</div>`;
  }

  /**
   * Start interval for countdown updates
   */
  startCountdownUpdates() {
    // Clear existing interval if any
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
    }

    // Update every second
    this.updateInterval = setInterval(() => {
      this.updateCountdowns();
    }, 1000);
  }

  /**
   * Update all countdown displays
   */
  async updateCountdowns() {
    const events = await EventManager.getEventsSorted(true);

    events.forEach(event => {
      const card = document.querySelector(`.event-card[data-event-id="${event.id}"]`);
      if (!card) return;

      const timeDiff = TimeUtils.getTimeDifference(event.targetDate);
      const displayUnits = event.displayUnits || { days: true, hours: true, minutes: true, seconds: true };

      // Check if just expired
      const wasExpired = card.classList.contains('expired');
      const isExpired = timeDiff.expired;

      if (isExpired && !wasExpired) {
        // Just expired! Trigger celebration
        this.celebrateExpiration(card, event);
        card.classList.add('expired');
      }

      // Update each unit group and handle visibility
      const unitGroups = card.querySelectorAll('.countdown-unit-group');

      // Update days
      if (displayUnits.days) {
        const daysGroup = Array.from(unitGroups).find(g => g.dataset.unitType === 'days');
        if (daysGroup) {
          this.updateUnitGroup(daysGroup, timeDiff.days, 'days', event.color);
          this.toggleUnitVisibility(daysGroup, timeDiff.days, false);
        }
      }

      // Update hours
      if (displayUnits.hours) {
        const hoursGroup = Array.from(unitGroups).find(g => g.dataset.unitType === 'hours');
        if (hoursGroup) {
          this.updateUnitGroup(hoursGroup, timeDiff.hours, 'hours', event.color);
          this.toggleUnitVisibility(hoursGroup, timeDiff.hours, false);
        }
      }

      // Update minutes
      if (displayUnits.minutes) {
        const minutesGroup = Array.from(unitGroups).find(g => g.dataset.unitType === 'minutes');
        if (minutesGroup) {
          this.updateUnitGroup(minutesGroup, timeDiff.minutes, 'minutes', event.color);
          this.toggleUnitVisibility(minutesGroup, timeDiff.minutes, false);
        }
      }

      // Update seconds (never hide)
      if (displayUnits.seconds) {
        const secondsGroup = Array.from(unitGroups).find(g => g.dataset.unitType === 'seconds');
        if (secondsGroup) {
          this.updateUnitGroup(secondsGroup, timeDiff.seconds, 'seconds', event.color);
          this.toggleUnitVisibility(secondsGroup, timeDiff.seconds, true);
        }
      }

      // Update separators visibility
      this.updateSeparatorsVisibility(card);
    });
  }

  /**
   * Toggle unit visibility based on value
   */
  toggleUnitVisibility(unitGroup, value, isSeconds) {
    if (!unitGroup) return;

    // Never hide seconds, hide others if value is 0
    if (!isSeconds && value === 0) {
      unitGroup.style.display = 'none';
    } else {
      unitGroup.style.display = 'flex';
    }
  }

  /**
   * Update separators visibility (hide if adjacent units are hidden)
   */
  updateSeparatorsVisibility(card) {
    const countdown = card.querySelector('.countdown');
    if (!countdown) return;

    const children = Array.from(countdown.children);

    children.forEach((child, index) => {
      if (child.classList.contains('countdown-separator')) {
        // Check if previous and next elements are visible
        const prevElement = children[index - 1];
        const nextElement = children[index + 1];

        const prevVisible = prevElement && prevElement.style.display !== 'none';
        const nextVisible = nextElement && nextElement.style.display !== 'none';

        if (prevVisible && nextVisible) {
          child.style.display = 'inline';
        } else {
          child.style.display = 'none';
        }
      }
    });
  }

  /**
   * Celebrate when countdown reaches 0
   */
  celebrateExpiration(card, event) {
    // Play celebration sound
    this.playChime();

    // Trigger confetti animation
    this.showConfetti(card);
  }

  /**
   * Play a celebration chime sound
   */
  playChime() {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const notes = [523.25, 659.25, 783.99]; // C5, E5, G5 (major chord)

    notes.forEach((frequency, index) => {
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.value = frequency;
      oscillator.type = 'sine';

      const startTime = audioContext.currentTime + (index * 0.1);
      gainNode.gain.setValueAtTime(0.3, startTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.5);

      oscillator.start(startTime);
      oscillator.stop(startTime + 0.5);
    });
  }

  /**
   * Show confetti animation
   */
  showConfetti(card) {
    const confettiContainer = document.createElement('div');
    confettiContainer.className = 'confetti-container';
    card.appendChild(confettiContainer);

    // Create 30 confetti pieces
    for (let i = 0; i < 30; i++) {
      const confetti = document.createElement('div');
      confetti.className = 'confetti';

      // Random colors
      const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#f9ca24', '#6c5ce7', '#a29bfe'];
      confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];

      // Random position and delay
      confetti.style.left = Math.random() * 100 + '%';
      confetti.style.animationDelay = Math.random() * 0.5 + 's';
      confetti.style.animationDuration = (Math.random() * 1 + 1.5) + 's';

      confettiContainer.appendChild(confetti);
    }

    // Remove confetti after animation
    setTimeout(() => {
      confettiContainer.remove();
    }, 3000);
  }

  /**
   * Update a single unit group (digits + label)
   */
  updateUnitGroup(unitGroup, newValue, unit, color) {
    if (!unitGroup) return;

    const digitCards = unitGroup.querySelectorAll('.digit-card');
    const digits = String(newValue).padStart(2, '0').split('');

    digitCards.forEach((digitCard, index) => {
      const newDigit = digits[index];
      const currentDigit = digitCard.textContent.trim();

      if (newDigit !== currentDigit) {
        // Add flipping class
        digitCard.classList.add('flipping');

        // Update digit after half animation
        setTimeout(() => {
          digitCard.textContent = newDigit;
        }, 300);

        // Remove flipping class after animation
        setTimeout(() => {
          digitCard.classList.remove('flipping');
        }, 600);
      }
    });

    // Update unit label
    const unitLabel = unitGroup.querySelector('.countdown-unit');
    if (unitLabel) {
      unitLabel.textContent = TimeUtils.formatUnitName(unit, newValue);
    }
  }

  /**
   * Update slider gradient based on value
   */
  updateSliderGradient() {
    const slider = document.getElementById('displayLevel');
    const value = parseInt(slider.value);
    const percentage = ((value - 1) / 3) * 100; // Convert 1-4 to 0-100%

    slider.style.background = `linear-gradient(to right,
      var(--primary-color) 0%,
      var(--primary-color) ${percentage}%,
      #e0e0e0 ${percentage}%,
      #e0e0e0 100%)`;
  }

  /**
   * Update preview countdown based on selected level
   */
  updatePreview() {
    const slider = document.getElementById('displayLevel');
    const level = parseInt(slider.value); // 1=days, 2=hours, 3=minutes, 4=seconds

    const preview = document.getElementById('previewCountdown');
    const units = preview.querySelectorAll('.preview-unit');
    const separators = preview.querySelectorAll('.preview-separator');

    // Determine which units to show based on level (cumulative)
    const showDays = level >= 1;
    const showHours = level >= 2;
    const showMinutes = level >= 3;
    const showSeconds = level >= 4;

    // Update visibility
    units[0].classList.toggle('hidden', !showDays);
    units[1].classList.toggle('hidden', !showHours);
    units[2].classList.toggle('hidden', !showMinutes);
    units[3].classList.toggle('hidden', !showSeconds);

    // Update separators (hide if adjacent units are hidden)
    const visibleUnits = [showDays, showHours, showMinutes, showSeconds];
    separators.forEach((separator, index) => {
      const currentVisible = visibleUnits[index];
      const nextVisible = visibleUnits[index + 1];
      separator.classList.toggle('hidden', !currentVisible || !nextVisible);
    });
  }

  /**
   * Populate form for editing an event
   */
  async populateFormForEdit(eventId) {
    const event = await EventManager.getEventById(eventId);
    if (!event) return;

    document.getElementById('eventTitle').value = event.title;
    document.getElementById('eventDate').value = TimeUtils.formatDatetimeLocal(new Date(event.targetDate));

    // Convert displayUnits back to level (1-4)
    const displayUnits = event.displayUnits || { days: true, hours: true, minutes: true, seconds: true };
    let level = 4; // default (all units)

    if (displayUnits.seconds) {
      level = 4;
    } else if (displayUnits.minutes) {
      level = 3;
    } else if (displayUnits.hours) {
      level = 2;
    } else if (displayUnits.days) {
      level = 1;
    }

    // Set the slider value
    const slider = document.getElementById('displayLevel');
    slider.value = level;

    this.updateSliderGradient();
    this.updatePreview();
  }

  /**
   * Handle form submission
   */
  async handleFormSubmit(e) {
    e.preventDefault();

    const formData = new FormData(e.target);
    const title = formData.get('title');
    const targetDate = formData.get('targetDate');
    const level = parseInt(formData.get('displayLevel')); // 1-4

    // Convert display level to cumulative units
    const displayUnits = {
      days: level >= 1,
      hours: level >= 2,
      minutes: level >= 3,
      seconds: level >= 4
    };

    // Validate future date
    if (!TimeUtils.isValidFutureDate(targetDate)) {
      alert(I18n.t('selectFutureDate'));
      return;
    }

    try {
      if (this.editingEventId) {
        // Update existing event
        await EventManager.updateEvent(this.editingEventId, {
          title,
          targetDate: new Date(targetDate).toISOString(),
          displayUnits
        });
      } else {
        // Create new event
        await EventManager.createEvent({
          title,
          targetDate: new Date(targetDate).toISOString(),
          displayUnits
        });
      }

      // Reset form and switch to view mode
      e.target.reset();
      this.editingEventId = null;
      this.switchMode('view');

      // Re-render events
      await this.renderEvents();

      // Force badge update
      chrome.runtime.sendMessage({ action: 'updateBadge' });

    } catch (error) {
      console.error('Error saving event:', error);
      alert(I18n.t('errorSaving'));
    }
  }

  /**
   * Handle edit button click
   */
  async handleEdit(eventId) {
    this.switchMode('edit', eventId);
  }

  /**
   * Handle cancel button
   */
  handleCancel() {
    this.elements.eventForm.reset();
    this.editingEventId = null;
    this.switchMode('view');
  }

  /**
   * Handle event deletion
   */
  async handleDelete(eventId) {
    if (!confirm(I18n.t('confirmDelete'))) {
      return;
    }

    try {
      await EventManager.deleteEvent(eventId);
      await this.renderEvents();

      // Force badge update
      chrome.runtime.sendMessage({ action: 'updateBadge' });

    } catch (error) {
      console.error('Error deleting event:', error);
      alert(I18n.t('errorDeleting'));
    }
  }

  /**
   * Escape HTML to prevent XSS
   */
  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  /**
   * Darken a color by a percentage
   */
  darkenColor(color, percent) {
    const num = parseInt(color.replace('#', ''), 16);
    const amt = Math.round(2.55 * percent);
    const R = (num >> 16) - amt;
    const G = (num >> 8 & 0x00FF) - amt;
    const B = (num & 0x0000FF) - amt;
    return '#' + (0x1000000 + (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
      (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
      (B < 255 ? B < 1 ? 0 : B : 255))
      .toString(16)
      .slice(1);
  }
}

// Initialize popup when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  new PopupController();
});

// Cleanup interval when popup closes
window.addEventListener('beforeunload', () => {
  if (window.popupController && window.popupController.updateInterval) {
    clearInterval(window.popupController.updateInterval);
  }
});
