# Global Dynamic Theme System

## Overview
A unified, synchronized theme management system that provides unlimited color customization across the entire multi-page Expense Tracker application.

## Files

### 1. **theme.js** (NEW)
Shared theme management library with a singleton API `ThemeManager`. This file contains:
- Color conversion helpers (hex ↔ RGB)
- Luminance calculation (WCAG contrast detection)
- Palette generation for light and dark modes
- CSS variable management
- localStorage persistence
- Cross-tab synchronization via storage events

**Key API Methods:**
- `ThemeManager.init()` - Initialize theme on page load
- `ThemeManager.setThemeMode(mode)` - Set 'dark' or 'light' mode
- `ThemeManager.toggleThemeMode()` - Toggle between modes
- `ThemeManager.applyThemeColor(hex, save)` - Apply custom color and persist
- `ThemeManager.resetTheme()` - Reset to default color
- `ThemeManager.watchStorageChanges()` - Listen for changes from other tabs
- `ThemeManager.updateColorPickerUI(element)` - Sync picker with saved color

### 2. **Minorproject.html** (MAIN APP)
- Includes `theme.js`
- Color picker input + Reset button in header
- Theme toggle button
- Simplified theme initialization (delegates to ThemeManager)
- All colors controlled via CSS variables

### 3. **analytics.html** (ANALYTICS PAGE)
- Includes `theme.js`
- Color picker input + Reset button
- Theme toggle button
- Full theme sync with main app

### 4. **settings.html** (SETTINGS PAGE)
- Includes `theme.js`
- Color picker input + Reset button
- Theme toggle button
- PIN management (unchanged)
- Full theme sync with main app

## CSS Variables

All pages use the following CSS variables (set by theme.js):
```css
--accent              /* Primary accent color (user-chosen or default) */
--accent-2            /* Secondary accent (derived, darker) */
--accent-foreground   /* Text color on accent backgrounds (auto-computed) */
--bg1                 /* Primary background gradient color */
--bg2                 /* Secondary background gradient color */
--card                /* Card/container background */
--card-border         /* Card border color */
--text-primary        /* Primary text color */
--text-secondary      /* Secondary/muted text color */
--muted               /* Muted text color */
--muted-2             /* More muted text color */
--danger              /* Danger/alert color */
--glass               /* Semi-transparent overlay color */
```

## localStorage Keys

- `exp_tracker_theme_v1` - Current theme mode ('dark' or 'light')
- `exp_tracker_theme_color_v1` - Custom theme color (hex, e.g., '#ff6600')

## How It Works

1. **On Page Load:**
   - `theme.js` script loads first
   - Each page calls `ThemeManager.init()` which:
     - Reads saved mode from localStorage
     - Applies 'dark' class to body if needed
     - Reads saved color from localStorage
     - Generates appropriate palette (light or dark)
     - Applies all CSS variables

2. **Live Preview:**
   - User picks a color using the color picker
   - `input` event triggers `ThemeManager.applyThemeColor(hex, true)`
   - Palette is generated based on current mode
   - CSS variables are updated instantly
   - Color is saved to localStorage

3. **Mode Toggle:**
   - User clicks "Toggle Theme" button
   - `ThemeManager.toggleThemeMode()` is called
   - Mode is saved to localStorage
   - 'dark' class toggled on body
   - Saved color palette is re-generated for the new mode
   - CSS variables are updated

4. **Reset:**
   - User clicks "Reset" button
   - `ThemeManager.resetTheme()` is called
   - Saved color is removed from localStorage
   - Default color (#310fee) is applied

5. **Cross-Tab Sync:**
   - `ThemeManager.watchStorageChanges()` listens for storage events
   - When user changes theme on one page/tab:
     - Other tabs detect the change via storage event
     - Theme is automatically updated on all pages
     - No page reload needed

## Contrast & Accessibility

- **Luminance Detection:** Uses WCAG relative luminance formula to determine if text should be black or white
- **Mode-Aware Palettes:**
  - **Light Mode:** Derives background colors by lightening the base color; text is dark
  - **Dark Mode:** Desaturates and lightens the base color for better visibility; text is light
- **Automatic Foreground:** `--accent-foreground` is computed from luminance (black for bright colors, white for dark colors)

## Features

✅ Unlimited color customization (any hex color)
✅ Automatic text color (always readable)
✅ Light and Dark modes
✅ Live preview (instant updates)
✅ Persistent storage (survives page reload)
✅ Cross-tab synchronization
✅ Smooth CSS transitions
✅ Reset to defaults
✅ Shared across all pages (Minorproject.html, analytics.html, settings.html)

## Testing Checklist

- [ ] Pick a color on main page, verify it appears on analytics and settings
- [ ] Toggle dark/light mode on analytics, verify sync on other pages
- [ ] Click reset on settings, verify color reverts everywhere
- [ ] Open two tabs and change theme in one, verify other updates automatically
- [ ] Reload page, verify color persists
- [ ] Pick bright color, verify text is readable (should be dark)
- [ ] Pick dark color, verify text is readable (should be light)
- [ ] All UI elements (buttons, cards, headers, inputs) use the theme color

## Future Enhancements

- Add preset theme palettes for quick selection
- Show live contrast ratio feedback
- Add color history / recent colors
- Per-element color override UI
- Export/import theme configurations
