# Development Guide

## Code Style

### Comments and Documentation
- **Code comments**: English
- **Variable/function names**: English
- **User-facing text**: Use i18n system
- **Documentation**: English

### Naming Conventions
- Classes: `PascalCase`
- Functions/Methods: `camelCase`
- Constants: `UPPER_SNAKE_CASE`
- Private methods: prefix with `_` (e.g., `_privateMethod`)

## Architecture

### Module Structure

The extension follows a layered architecture:

```
┌─────────────────────────────────────┐
│         Popup UI Layer              │
│      (popup.js, popup.html)         │
└─────────────────────────────────────┘
                 ↓
┌─────────────────────────────────────┐
│      Business Logic Layer           │
│   (EventManager, TimeUtils)         │
└─────────────────────────────────────┘
                 ↓
┌─────────────────────────────────────┐
│        Data Layer                   │
│      (StorageManager)               │
└─────────────────────────────────────┘
                 ↓
┌─────────────────────────────────────┐
│     Chrome Storage API              │
└─────────────────────────────────────┘
```

### Key Components

#### StorageManager (`lib/storage.js`)
- Abstracts Chrome Storage API
- Provides default settings
- Handles storage change listeners
- No business logic - only storage operations

#### TimeUtils (`lib/time-utils.js`)
- Pure utility functions for time calculations
- No side effects
- Stateless operations
- Handles unit conversions and formatting

#### EventManager (`lib/event-manager.js`)
- CRUD operations for events
- Event sorting and filtering
- Uses StorageManager for persistence
- Uses TimeUtils for calculations

#### Service Worker (`background/service-worker.js`)
- Updates badge every minute via Alarms API
- Responds to storage changes
- Handles messages from popup
- Runs independently from popup

#### PopupController (`popup/popup.js`)
- Main UI controller
- Handles user interactions
- Updates countdown displays
- Manages view/edit mode switching

## Adding New Features

### 1. Adding a new time unit

**TimeUtils.js:**
```javascript
static UNITS = {
  // ...existing units
  WEEKS: 'weeks'
};

static getValueInUnit(timeDiff, unit) {
  switch (unit) {
    // ...existing cases
    case this.UNITS.WEEKS:
      return Math.floor(timeDiff.totalDays / 7);
    default:
      return timeDiff.totalDays;
  }
}
```

**i18n files (es.json, en.json):**
```json
{
  "units": {
    "weeks": "Semanas",
    "week": "semana",
    "weeks_plural": "semanas"
  }
}
```

### 2. Adding a new event field

**EventManager.js:**
```javascript
static async createEvent(eventData) {
  const newEvent = {
    id: crypto.randomUUID(),
    title: eventData.title,
    targetDate: eventData.targetDate,
    displayLevel: parseInt(eventData.displayLevel) || 4,
    priority: eventData.priority || 'normal', // New field
    createdAt: new Date().toISOString()
  };
  // ...
}
```

**popup.html:**
```html
<div class="form-group">
  <label for="eventPriority">Priority</label>
  <select id="eventPriority" name="priority">
    <option value="low">Low</option>
    <option value="normal">Normal</option>
    <option value="high">High</option>
  </select>
</div>
```

### 3. Adding internationalization

The extension supports i18n through the `I18n` class:

**Usage:**
```javascript
// In popup.js or other client code
await I18n.init('es'); // or 'en'

const saveButtonText = I18n.t('buttons.save'); // "Guardar"
const confirmMsg = I18n.t('messages.confirmDelete'); // "¿Eliminar este evento?"
```

**Adding new translations:**

1. Add to `locales/es.json`:
```json
{
  "newSection": {
    "key": "Valor en español"
  }
}
```

2. Add to `locales/en.json`:
```json
{
  "newSection": {
    "key": "Value in English"
  }
}
```

3. Use in code:
```javascript
const text = I18n.t('newSection.key');
```

## Testing Checklist

Before considering a feature complete, test:

- [ ] Create event - appears in list and badge
- [ ] Multiple events - badge shows closest one (sorted correctly)
- [ ] Delete event - badge updates immediately
- [ ] Event expires - countdown reaches zero
- [ ] Close/reopen Chrome - events persist
- [ ] Display level slider - all 4 levels work correctly
- [ ] Preview countdown updates when slider changes
- [ ] Real-time countdown updates (every second)
- [ ] Badge updates every minute via alarms
- [ ] No console errors in popup or service worker
- [ ] Storage changes sync across popup instances
- [ ] i18n works in both Spanish and English
- [ ] Events sorted by closest date first
- [ ] Invalid/past dates rejected

## Performance Guidelines

1. **Minimize reflows**: Batch DOM updates
2. **Use event delegation**: Don't attach listeners to every element
3. **Cleanup intervals**: Always clear intervals on component unmount
4. **Cache DOM queries**: Store frequently accessed elements
5. **Debounce expensive operations**: Use requestAnimationFrame for animations

## Common Issues

### Badge not updating
- Check service worker is running: `chrome://extensions/` → "service worker"
- Verify alarm is created: Chrome DevTools → `chrome.alarms.getAll()`
- Check events exist: DevTools → Application → Storage

### Animations stuttering
- Use CSS transforms instead of position/size changes
- Enable GPU acceleration with `transform: translateZ(0)`
- Avoid updating too many elements simultaneously

### Storage not persisting
- Verify using `chrome.storage.local` not `localStorage`
- Check storage quota: `chrome.storage.local.getBytesInUse()`
- Ensure async/await is used correctly

## Debugging Tips

### Popup debugging
```javascript
// Right-click popup → Inspect
console.log('Current events:', await EventManager.getAllEvents());
console.log('Closest event:', await EventManager.getClosestEvent());
```

### Service worker debugging
```javascript
// chrome://extensions/ → service worker
console.log('Badge update triggered');
chrome.action.getBadgeText({}, (text) => console.log('Current badge:', text));
```

### Storage debugging
```javascript
// In either context
chrome.storage.local.get(null, (items) => {
  console.log('All storage:', items);
});
```

## Release Process

1. **Test thoroughly** using the checklist above
2. **Update version** in `manifest.json`
3. **Build package**: Zip the entire directory (exclude .git, node_modules, etc.)
4. **Test packaged version**: Load the .zip in Chrome
5. **Publish** to Chrome Web Store (if desired)

## Resources

- [Chrome Extension Docs](https://developer.chrome.com/docs/extensions/)
- [Manifest V3 Migration](https://developer.chrome.com/docs/extensions/mv3/intro/)
- [Chrome Storage API](https://developer.chrome.com/docs/extensions/reference/storage/)
- [Chrome Alarms API](https://developer.chrome.com/docs/extensions/reference/alarms/)
