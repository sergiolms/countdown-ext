# Installation Guide - Countdown Extension

## Chrome Installation

### Step 1: Open the extensions page

1. Open **Google Chrome**
2. Type in the address bar: `chrome://extensions/`
3. Press Enter

### Step 2: Enable Developer Mode

1. In the top right corner, find the **"Developer mode"** toggle
2. Enable it (it should turn blue)

### Step 3: Load the extension

1. Click the **"Load unpacked"** button (top left corner)
2. Navigate to the `cuenta-atras` folder
3. Select the folder and click **"Select"**

### Step 4: Verify installation

1. The extension should appear in the extensions list
2. Verify it's enabled (the toggle should be blue)
3. The extension icon will appear in Chrome's toolbar

### Step 5: Pin the icon (optional but recommended)

1. Click the puzzle icon (🧩) in the toolbar
2. Find "Countdown" in the list
3. Click the pin icon (📌) to anchor it to the toolbar

## Edge Installation

Microsoft Edge also supports Chrome extensions:

1. Open **Microsoft Edge**
2. Go to `edge://extensions/`
3. Enable **"Developer mode"**
4. Click **"Load unpacked"**
5. Select the `cuenta-atras` folder

## Brave Installation

Brave Browser is also compatible:

1. Open **Brave**
2. Go to `brave://extensions/`
3. Enable **"Developer mode"**
4. Click **"Load unpacked"**
5. Select the `cuenta-atras` folder

## Installation Verification

### 1. Verify it loaded correctly

- There should be no red errors on the extension card
- Status should be "Enabled"

### 2. Test basic functionality

1. Click on the extension icon
2. The popup should open showing "My Events" and the message "No events"
3. Click "New Event"
4. Fill out the form:
   - Enter an event name
   - Select a future date and time
   - Adjust the "Display until" slider to choose which units to show
5. Click "Save"
6. The event should appear in the list with a live countdown
7. The icon badge should show the remaining time (e.g., "5d")
8. The countdown should update in real-time

### 3. Verify persistence

1. Close the popup
2. Close Chrome completely
3. Reopen Chrome
4. Click on the extension icon
5. Your events should still be there

## Troubleshooting

### Icon doesn't appear in the toolbar

**Solution**:
- Click the puzzle icon (🧩)
- Find "Countdown"
- Click the pin to anchor it

### Errors loading the extension

**Error: "Manifest file is missing or unreadable"**
- Verify you selected the correct folder (`cuenta-atras`)
- Make sure the `manifest.json` file exists in the root

**Error: "Manifest version 2 is deprecated"**
- This extension uses Manifest V3, this error shouldn't appear
- If it does, verify your Chrome is updated (version 88+)

### Popup doesn't open

**Solution**:
1. Go to `chrome://extensions/`
2. Find the "Countdown" extension
3. Click "Reload" (refresh icon ⟳)
4. Try opening the popup again

### Badge doesn't update

**Solution**:
1. Go to `chrome://extensions/`
2. Find the "Countdown" extension
3. Click "service worker" (blue link)
4. Verify there are no errors in the console
5. Reload the extension if necessary

### Events don't save

**Solution**:
1. Open the popup
2. Right-click → "Inspect"
3. Go to the "Application" tab
4. In the left panel: Storage → Local Storage
5. Verify the extension domain appears
6. If there's no data, there might be a permissions issue

## Update the extension

When you make changes to the code:

1. Go to `chrome://extensions/`
2. Find the "Countdown" extension
3. Click the **reload** button (⟳)
4. Changes will be applied immediately

**Note**: If you modify the `manifest.json`, you might need to uninstall and reload the extension.

## Uninstall the extension

1. Go to `chrome://extensions/`
2. Find the "Countdown" extension
3. Click **"Remove"**
4. Confirm deletion

**Note**: This will delete all saved events.

## Export configuration (future)

This functionality will be available in future versions. For now, if you want to backup your events:

1. Open the popup
2. Right-click → "Inspect"
3. In Console, type:
```javascript
chrome.storage.local.get(null, (items) => {
  console.log(JSON.stringify(items, null, 2));
});
```
4. Copy the resulting JSON and save it to a file

## Languages

The extension automatically detects your browser's language:

- **Chrome in Spanish** → Extension will display in Spanish
- **Chrome in English** → Extension will display in English
- **Other languages** → Spanish is used by default

To change Chrome's language:
1. Go to `chrome://settings/languages`
2. Change the preferred language
3. Restart Chrome

## Support

If you encounter issues not listed here:

1. Verify Chrome is updated to the latest version
2. Check the popup and service worker console for errors
3. Report the issue with screenshots of the errors
