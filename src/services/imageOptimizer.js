/**
 * @file src/services/imageOptimizer.js
 * @description Client-side image downscaling and JPEG compression helpers for fast mobile uploads and quota-safe fallbacks.
 */

/**
 * Computes scaled dimensions preserving aspect ratio.
 * @param {number} width
 * @param {number} height
 * @param {number} maxDimension
 * @returns {{ width: number, height: number }}
 */
function fitDimensions(width, height, maxDimension) {
  if (width <= maxDimension && height <= maxDimension) {
    return { width, height };
  }
  if (width > height) {
    return {
      width: maxDimension,
      height: Math.max(1, Math.round((height * maxDimension) / width))
    };
  }
  return {
    width: Math.max(1, Math.round((width * maxDimension) / height)),
    height: maxDimension
  };
}

/**
 * Reads a File into a Data URL.
 * @param {File} file
 * @returns {Promise<string>}
 */
function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => resolve(String(event.target?.result || ''));
    reader.onerror = () => reject(new Error('Failed to read file from disk'));
    reader.readAsDataURL(file);
  });
}

/**
 * Loads an Image element from a data URL.
 * @param {string} dataUrl
 * @returns {Promise<HTMLImageElement>}
 */
function loadImageElement(dataUrl) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Invalid or unsupported image file'));
    img.src = dataUrl;
  });
}

/**
 * Compresses an image file into a quota-safe JPEG data URL fallback.
 * @param {File} file
 * @param {number} [maxWidth=800]
 * @param {number} [quality=0.75]
 * @returns {Promise<{ success: boolean, url?: string, error?: string }>}
 */
export async function compressImageToDataUrl(file, maxWidth = 800, quality = 0.75) {
  try {
    const rawDataUrl = await readFileAsDataUrl(file);
    if (!file.type || !file.type.startsWith('image/')) {
      return { success: true, url: rawDataUrl };
    }

    try {
      const img = await loadImageElement(rawDataUrl);
      const { width, height } = fitDimensions(img.width, img.height, maxWidth);
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        return { success: true, url: rawDataUrl };
      }
      ctx.drawImage(img, 0, 0, width, height);
      return { success: true, url: canvas.toDataURL('image/jpeg', quality) };
    } catch {
      return { success: true, url: rawDataUrl };
    }
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Failed to process image file'
    };
  }
}

/**
 * Pre-optimizes high-resolution camera photos into crisp ~250KB JPEG File blobs prior to server upload.
 * @param {File} file
 * @param {number} [maxDimension=1600]
 * @param {number} [quality=0.85]
 * @returns {Promise<File>}
 */
export async function prepareImageForUpload(file, maxDimension = 1600, quality = 0.85) {
  if (!file || !file.type || !file.type.startsWith('image/')) {
    return file;
  }

  try {
    const dataUrl = await readFileAsDataUrl(file);
    const img = await loadImageElement(dataUrl);
    const { width, height } = fitDimensions(img.width, img.height, maxDimension);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;

    ctx.drawImage(img, 0, 0, width, height);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
    if (!blob) return file;

    const cleanName = (file.name || 'photo.jpg').replace(/\.[^/.]+$/, '') + '.jpg';
    return new File([blob], cleanName, { type: 'image/jpeg' });
  } catch {
    return file;
  }
}
