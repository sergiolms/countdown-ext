// Service Worker for badge management and alarms
importScripts('../lib/storage.js', '../lib/time-utils.js', '../lib/event-manager.js');

const ALARM_NAME = 'countdown_update';
const UPDATE_INTERVAL = 1; // minutes

/**
 * Updates the extension badge with the closest event
 */
async function updateBadge() {
  try {
    const closestEvent = await EventManager.getClosestEvent();

    if (!closestEvent) {
      // No active events
      chrome.action.setBadgeText({ text: '' });
      return;
    }

    const timeDiff = TimeUtils.getTimeDifference(closestEvent.targetDate);

    if (timeDiff.expired) {
      // Expired event
      chrome.action.setBadgeText({ text: '0' });
      chrome.action.setBadgeBackgroundColor({ color: '#f44336' }); // Red
      return;
    }

    // Determine best unit for badge
    const unit = TimeUtils.getBestUnit(closestEvent, timeDiff);
    const value = TimeUtils.getValueInUnit(timeDiff, unit);
    const badgeText = TimeUtils.formatForBadge(value, unit);

    // Update badge
    chrome.action.setBadgeText({ text: badgeText });
    chrome.action.setBadgeBackgroundColor({ color: closestEvent.color || '#4CAF50' });

  } catch (error) {
    console.error('Error updating badge:', error);
  }
}

/**
 * Creates or updates the alarm for periodic badge updates
 */
function setupAlarm() {
  chrome.alarms.create(ALARM_NAME, {
    periodInMinutes: UPDATE_INTERVAL
  });
}

// Event Listeners

// When extension is installed or updated
chrome.runtime.onInstalled.addListener(() => {
  console.log('Extension installed/updated');
  setupAlarm();
  updateBadge();
});

// When Chrome starts
chrome.runtime.onStartup.addListener(() => {
  console.log('Chrome started');
  setupAlarm();
  updateBadge();
});

// When alarm fires (every minute)
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === ALARM_NAME) {
    updateBadge();
  }
});

// When storage changes (events added/removed/updated)
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.countdown_events) {
    // Update badge immediately when events change
    updateBadge();
  }
});

// Message from popup to force update
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.action === 'updateBadge') {
    updateBadge().then(() => {
      sendResponse({ success: true });
    });
    return true; // Indicates async response
  }
});
