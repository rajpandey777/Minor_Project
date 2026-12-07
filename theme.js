/**
 * Shared Theme Management System
 * Handles dynamic color theming, contrast detection, palette generation, and persistence.
 * Include this file on every page that needs theme support.
 */

const ThemeManager = (() => {
  // localStorage keys
  const THEME_KEY = 'exp_tracker_theme_v1'; // 'dark' or 'light'
  const THEME_COLOR_KEY = 'exp_tracker_theme_color_v1'; // hex color like #310fee

  // Default palettes
  const DEFAULT_COLOR = '#310fee';
  const DEFAULT_LIGHT_PALETTE = {
    accent: '#310fee',
    accentForeground: '#ffffff',
    accentSecondary: '#03203b',
    bg1: '#c8da96',
    bg2: '#4aca64',
    card: '#ffffff',
    cardBorder: 'rgba(99,130,180,0.08)',
    textPrimary: '#010a12',
    textSecondary: '#234d71',
    muted: '#010a12',
    muted2: '#666'
  };

  const DEFAULT_DARK_PALETTE = {
    accent: '#7dd3fc',
    accentForeground: '#081828',
    accentSecondary: '#0b6475',
    bg1: '#06121a',
    bg2: '#0b1620',
    card: '#071826',
    cardBorder: 'rgba(255,255,255,0.04)',
    textPrimary: '#e6f7ff',
    textSecondary: '#98c7d8',
    muted: '#cfeaf5',
    muted2: '#7fa8b8'
  };

  // Helper: convert hex to RGB
  function hexToRgb(hex) {
    const h = hex.replace('#', '');
    const bigint = parseInt(
      h.length === 3 ? h.split('').map(c => c + c).join('') : h,
      16
    );
    return {
      r: (bigint >> 16) & 255,
      g: (bigint >> 8) & 255,
      b: bigint & 255
    };
  }

  // Helper: convert RGB to hex
  function rgbToHex(r, g, b) {
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  // Helper: calculate luminance (WCAG formula)
  function rgbToLuminance(r, g, b) {
    const srgb = [r, g, b].map(v => {
      v = v / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * srgb[0] + 0.7152 * srgb[1] + 0.0722 * srgb[2];
  }

  // Helper: get readable text color (black or white) based on background luminance
  function getContrastColor(hex) {
    const { r, g, b } = hexToRgb(hex);
    const lum = rgbToLuminance(r, g, b);
    return lum > 0.5 ? '#000000' : '#ffffff';
  }

  // Helper: shade a hex color by a percentage (positive=lighter, negative=darker)
  function shadeHex(hex, percent) {
    const { r, g, b } = hexToRgb(hex);
    const amt = Math.round(2.55 * percent);
    const nr = Math.min(255, Math.max(0, r + amt));
    const ng = Math.min(255, Math.max(0, g + amt));
    const nb = Math.min(255, Math.max(0, b + amt));
    return rgbToHex(nr, ng, nb);
  }

  // Helper: adjust saturation of a hex color
  function adjustSaturation(hex, factor) {
    const { r, g, b } = hexToRgb(hex);
    let rn = r / 255,
      gn = g / 255,
      bn = b / 255;
    const max = Math.max(rn, gn, bn),
      min = Math.min(rn, gn, bn);
    let h, s, l = (max + min) / 2;

    if (max === min) {
      h = s = 0;
    } else {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case rn:
          h = (gn - bn) / d + (gn < bn ? 6 : 0);
          break;
        case gn:
          h = (bn - rn) / d + 2;
          break;
        case bn:
          h = (rn - gn) / d + 4;
          break;
      }
      h /= 6;
    }

    s = Math.max(0, Math.min(1, s * factor));

    const hue2rgb = (p, q, t) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };

    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    rn = hue2rgb(p, q, h + 1 / 3);
    gn = hue2rgb(p, q, h);
    bn = hue2rgb(p, q, h - 1 / 3);

    return rgbToHex(
      Math.round(rn * 255),
      Math.round(gn * 255),
      Math.round(bn * 255)
    );
  }

  // Generate light-mode palette from base color
  function generateLightPalette(baseColor) {
    const fg = getContrastColor(baseColor);
    return {
      accent: baseColor,
      accentForeground: fg,
      accentSecondary: shadeHex(baseColor, -25),
      bg1: shadeHex(baseColor, 70),
      bg2: shadeHex(baseColor, 50),
      card: '#ffffff',
      cardBorder: 'rgba(99,130,180,0.08)',
      textPrimary: '#010a12',
      textSecondary: '#234d71',
      muted: '#010a12',
      muted2: '#666'
    };
  }

  // Generate dark-mode palette from base color
  function generateDarkPalette(baseColor) {
    const accentLight = adjustSaturation(shadeHex(baseColor, 30), 0.7);
    const fg = getContrastColor(accentLight);
    return {
      accent: accentLight,
      accentForeground: fg,
      accentSecondary: shadeHex(accentLight, -30),
      bg1: '#06121a',
      bg2: '#0b1620',
      card: '#071826',
      cardBorder: 'rgba(255,255,255,0.04)',
      textPrimary: '#e6f7ff',
      textSecondary: '#98c7d8',
      muted: '#cfeaf5',
      muted2: '#7fa8b8'
    };
  }

  // Apply palette to CSS variables
  function applyPalette(palette) {
    const root = document.documentElement;
    root.style.setProperty('--accent', palette.accent);
    root.style.setProperty('--accent-2', palette.accentSecondary);
    root.style.setProperty('--accent-foreground', palette.accentForeground);
    root.style.setProperty('--bg1', palette.bg1);
    root.style.setProperty('--bg2', palette.bg2);
    root.style.setProperty('--card', palette.card);
    root.style.setProperty('--card-border', palette.cardBorder);
    root.style.setProperty('--text-primary', palette.textPrimary);
    root.style.setProperty('--text-secondary', palette.textSecondary);
    root.style.setProperty('--muted', palette.muted);
    root.style.setProperty('--muted-2', palette.muted2);
  }

  // PUBLIC API

  return {
    // Get current theme mode
    getThemeMode() {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
      const prefersDark =
        window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      return prefersDark ? 'dark' : 'light';
    },

    // Set theme mode (dark/light) and persist
    setThemeMode(mode) {
      if (mode !== 'dark' && mode !== 'light') return;
      localStorage.setItem(THEME_KEY, mode);
      document.body.classList.toggle('dark', mode === 'dark');
      // Re-apply custom color if one exists
      const savedColor = localStorage.getItem(THEME_COLOR_KEY);
      if (savedColor) {
        this.applyThemeColor(savedColor, false);
      }
    },

    // Toggle between dark and light
    toggleThemeMode() {
      const current = this.getThemeMode();
      const next = current === 'dark' ? 'light' : 'dark';
      this.setThemeMode(next);
    },

    // Get current theme color
    getThemeColor() {
      return localStorage.getItem(THEME_COLOR_KEY) || DEFAULT_COLOR;
    },

    // Apply a custom theme color (hex) and persist
    applyThemeColor(hex, save = true) {
      if (!hex) return;
      const isDarkMode = document.body.classList.contains('dark');
      const palette = isDarkMode
        ? generateDarkPalette(hex)
        : generateLightPalette(hex);
      applyPalette(palette);
      if (save) {
        localStorage.setItem(THEME_COLOR_KEY, hex);
      }
    },

    // Reset theme to default
    resetTheme() {
      localStorage.removeItem(THEME_COLOR_KEY);
      this.applyThemeColor(DEFAULT_COLOR, false);
    },

    // Initialize theme on page load (should be called once per page)
    init() {
      const mode = this.getThemeMode();
      document.body.classList.toggle('dark', mode === 'dark');
      const savedColor = this.getThemeColor();
      this.applyThemeColor(savedColor, false);
    },

    // Sync theme when storage changes (from other tabs/pages)
    watchStorageChanges() {
      window.addEventListener('storage', (e) => {
        if (e.key === THEME_KEY) {
          const mode = localStorage.getItem(THEME_KEY);
          if (mode) {
            document.body.classList.toggle('dark', mode === 'dark');
            const savedColor = localStorage.getItem(THEME_COLOR_KEY);
            if (savedColor) {
              this.applyThemeColor(savedColor, false);
            }
          }
        }
        if (e.key === THEME_COLOR_KEY) {
          const color = localStorage.getItem(THEME_COLOR_KEY);
          if (color) {
            this.applyThemeColor(color, false);
          }
        }
      });
    },

    // Update color picker element to match saved color
    updateColorPickerUI(pickerElement) {
      if (pickerElement) {
        const color = this.getThemeColor();
        if (pickerElement.value.toLowerCase() !== color.toLowerCase()) {
          try {
            pickerElement.value = color;
          } catch (e) {}
        }
      }
    },

    // Constants
    THEME_KEY,
    THEME_COLOR_KEY,
    DEFAULT_COLOR,
    DEFAULT_LIGHT_PALETTE,
    DEFAULT_DARK_PALETTE
  };
})();
