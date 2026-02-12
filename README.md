# Countdown - Chrome Extension

A Chrome extension to manage multiple countdowns with a beautiful real-time display.

## Features

- ✨ **Multiple events** with customizable dates and times
- 📊 **Full countdown display** showing days:hours:minutes:seconds simultaneously
- 🔔 **Dynamic badge** on the icon showing time to the closest event
- ⚙️ **Configurable display level** - choose which units to show (days only, up to hours, up to minutes, or all units)
- 🔄 **Auto-switching** based on time remaining (configurable)
- 🎨 **Modern interface** with clean design
- 🌍 **i18n** support for Spanish and English
- 💾 **Persistent storage** using Chrome Storage API

## Installation

### Load in developer mode:

1. Open Chrome and go to `chrome://extensions/`
2. Enable **Developer mode** (top right corner)
3. Click **Load unpacked**
4. Select the `cuenta-atras` folder
5. Done! The icon will appear in the toolbar

## Usage

### Create an event:

1. Click on the extension icon
2. Press the **"New Event"** button
3. Fill out the form:
   - **Name**: Event title (e.g., "Birthday", "Vacation")
   - **Date and time**: When the event will occur
   - **Display until**: Slider to choose which units to display:
     - Level 1: Days only
     - Level 2: Days and Hours
     - Level 3: Days, Hours, and Minutes
     - Level 4: All units (Days, Hours, Minutes, Seconds)
4. Click **"Save"**

### View events:

- The main view shows all your events sorted by date (closest first)
- Each event displays:
  - Event name
  - Full countdown with selected units (e.g., "15 days : 08 hours : 30 minutes : 45 seconds")
  - Real-time updates

### Delete events:

- Hover over an event
- Click on the trash icon that appears
- Confirm deletion

### Icon badge:

- The badge shows the remaining time to the **closest** event
- Compact format: `15d`, `3h`, `45m`, `30s`
- Automatically switches to smaller units as time runs out
- Color changes to red when an event expires

## Project structure

```
cuenta-atras/
├── manifest.json           # Extension configuration (Manifest V3)
├── icons/                  # Extension icons
├── lib/                    # Data layer
│   ├── storage.js         # chrome.storage abstraction
│   ├── time-utils.js      # Time calculation utilities
│   ├── event-manager.js   # Event CRUD
│   └── i18n.js            # Internationalization system
├── locales/               # Translations
│   ├── es.json           # Spanish
│   └── en.json           # English
├── background/            # Service Worker
│   └── service-worker.js # Badge management and alarms
├── popup/                 # Popup interface
│   ├── popup.html        # HTML structure
│   ├── popup.css         # Styles and animations
│   └── popup.js          # Main controller
└── README.md             # This file
```

## Technologies

- **Manifest V3**: Current Chrome standard
- **Vanilla JavaScript**: No frameworks, better performance
- **CSS Animations**: GPU-accelerated animations
- **Chrome Storage API**: Data persistence
- **Chrome Alarms API**: Efficient badge updates

## Development

### Modify the code:

1. Edit the necessary files
2. Go to `chrome://extensions/`
3. Click the **reload** (⟳) button on the extension
4. Reload the popup if it's open

### Debugging:

- **Popup**: Right-click on the popup → "Inspect"
- **Service Worker**: `chrome://extensions/` → "service worker" (under the extension)
- **Storage**: DevTools → Application → Storage → Local Storage

## Future features

Ideas for upcoming versions:
- 🌙 Dark mode
- 🔔 Notifications when an event expires
- 🎨 Categories and custom colors per event
- 📤 Export/import events
- 🔄 Recurring events
- 📅 Google Calendar integration
- 🔊 Custom sounds
- ✏️ Edit existing events
- 🎬 Flip animations for number transitions

## License

MIT License - Feel free to use and modify.
