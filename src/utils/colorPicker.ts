import { FastAverageColor } from 'fast-average-color';

const fac = new FastAverageColor();

export const extractDominantColor = async (imageUrl: string): Promise<{ color: string; isDark: boolean }> => {
  try {
    const palette = await extractPalette(imageUrl);
    // Pick the first color from our smart palette (which is already sorted by vibrancy)
    const bestColor = palette[0] || '#ffffff';
    return {
      color: bestColor,
      isDark: isDarkHex(bestColor),
    };
  } catch (error) {
    console.error('Error extracting color:', error);
    return {
      color: '#ffffff',
      isDark: false,
    };
  }
};

export const extractPalette = async (imageUrl: string): Promise<string[]> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'Anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return resolve(['#ffffff', '#e5e5e5', '#cccccc', '#333333', '#000000']);

      const size = 50; // Smaller size for faster processing
      canvas.width = size;
      canvas.height = size;
      ctx.drawImage(img, 0, 0, size, size);
      const data = ctx.getImageData(0, 0, size, size).data;

      const colors: { r: number; g: number; b: number; s: number; v: number }[] = [];
      
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        
        // Convert to HSV to find saturation and value
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        const d = max - min;
        const s = max === 0 ? 0 : d / max;
        const v = max / 255;
        
        // Filter out very dark or very desaturated colors (gray/black/white)
        if (v > 0.15 && s > 0.15) {
          colors.push({ r, g, b, s, v });
        }
      }

      // Sort by a combination of saturation and value to find "vibrant" colors
      colors.sort((a, b) => (b.s * b.v) - (a.s * a.v));

      const palette: string[] = [];
      const usedColors: string[] = [];

      for (const c of colors) {
        const hex = `#${c.r.toString(16).padStart(2, '0')}${c.g.toString(16).padStart(2, '0')}${c.b.toString(16).padStart(2, '0')}`;
        
        // Ensure colors in palette are distinct
        const isTooSimilar = usedColors.some(uc => {
          const ur = parseInt(uc.substring(1, 3), 16);
          const ug = parseInt(uc.substring(3, 5), 16);
          const ub = parseInt(uc.substring(5, 7), 16);
          const diff = Math.abs(ur - c.r) + Math.abs(ug - c.g) + Math.abs(ub - c.b);
          return diff < 60;
        });

        if (!isTooSimilar) {
          palette.push(hex);
          usedColors.push(hex);
        }
        
        if (palette.length >= 6) break;
      }

      // Fallback if not enough vibrant colors found
      if (palette.length < 5) {
        palette.push('#ffffff', '#111111', '#ff0000');
      }

      resolve(palette.slice(0, 6));
    };
    img.onerror = () => resolve(['#ffffff', '#e5e5e5', '#cccccc', '#333333', '#000000']);
    img.src = imageUrl;
  });
};

export const isDarkHex = (hex: string) => {
  const color = hex.charAt(0) === '#' ? hex.substring(1, 7) : hex;
  const r = parseInt(color.substring(0, 2), 16) || 0;
  const g = parseInt(color.substring(2, 4), 16) || 0;
  const b = parseInt(color.substring(4, 6), 16) || 0;
  const uicolors = [r / 255, g / 255, b / 255];
  const c = uicolors.map((col) => {
    if (col <= 0.03928) {
      return col / 12.92;
    }
    return Math.pow((col + 0.055) / 1.055, 2.4);
  });
  const L = (0.2126 * c[0]) + (0.7152 * c[1]) + (0.0722 * c[2]);
  return L <= 0.179;
};

export const getContrastTextColor = (isDark: boolean) => {
  return isDark ? '#ffffff' : '#1a1a1a';
};
