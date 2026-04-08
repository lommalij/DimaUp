import { toJpeg } from 'html-to-image';

export const exportPin = async (elementId: string, filename: string = 'pinterest-pin.jpg') => {
  const element = document.getElementById(elementId);
  if (!element) {
    console.error(`Element with id ${elementId} not found`);
    return;
  }

  try {
    // Pinterest recommended size is 1000x1500, but we scale it to match the requested 500x971.
    const dataUrl = await toJpeg(element, {
      quality: 0.95,
      canvasWidth: 500,
      canvasHeight: 971,
      pixelRatio: 2, // Higher resolution
    });

    const link = document.createElement('a');
    link.download = filename;
    link.href = dataUrl;
    link.click();
  } catch (err) {
    console.error('Error exporting pin:', err);
  }
};
