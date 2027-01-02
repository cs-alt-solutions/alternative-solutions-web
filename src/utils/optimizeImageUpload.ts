/* src/utils/optimizeImageUpload.ts */

const BLOCKED_EXTENSIONS = new Set(['svg', 'html', 'htm', 'xml', 'js', 'mjs', 'cjs']);
const OPTIMIZABLE_MIMES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/avif']);

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10MB final upload cap
const MAX_RAW_INPUT_BYTES = 25 * 1024 * 1024; // Allow up to 25MB raw phone photos before compression
const MAX_DIMENSION_PX = 1800;
const OUTPUT_QUALITY = 0.82;

export function validateUploadFile(file: File, requireImage = false): string | null {
  const ext = (file.name.split('.').pop() || '').toLowerCase();
  const mime = (file.type || '').toLowerCase();

  if (BLOCKED_EXTENSIONS.has(ext) || mime === 'image/svg+xml' || mime === 'text/html') {
    return 'SVG, HTML, and script files are blocked for security.';
  }

  if (requireImage && !mime.startsWith('image/')) {
    return 'Only image files (JPG, PNG, WEBP, GIF, AVIF) are allowed here.';
  }

  if (file.size > MAX_RAW_INPUT_BYTES) {
    return 'File is too large (max 25MB before optimization).';
  }

  return null;
}

function loadImageElement(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Image decode failed'));
    img.src = url;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), type, quality);
  });
}

/**
 * Resizes and compresses large raster photos (JPG/PNG/WEBP/AVIF) in the browser
 * before uploading to Supabase Storage. Preserves GIFs and falls back cleanly
 * for unsupported browser formats (e.g. raw HEIC).
 */
export async function optimizeImageForUpload(file: File): Promise<File> {
  const mime = (file.type || '').toLowerCase();
  if (!OPTIMIZABLE_MIMES.has(mime)) {
    return file;
  }

  const objectUrl = URL.createObjectURL(file);

  try {
    const img = await loadImageElement(objectUrl);
    const { naturalWidth, naturalHeight } = img;
    if (!naturalWidth || !naturalHeight) return file;

    const longestSide = Math.max(naturalWidth, naturalHeight);
    const scale = longestSide > MAX_DIMENSION_PX ? MAX_DIMENSION_PX / longestSide : 1;
    const targetWidth = Math.max(1, Math.round(naturalWidth * scale));
    const targetHeight = Math.max(1, Math.round(naturalHeight * scale));

    // Skip work if already small and compact
    if (scale === 1 && file.size <= 350 * 1024) {
      return file;
    }

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) return file;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

    let blob = await canvasToBlob(canvas, 'image/webp', OUTPUT_QUALITY);
    let outExt = 'webp';
    let outMime = 'image/webp';

    // Fallback to JPEG if browser cannot encode WebP
    if (!blob || blob.type !== 'image/webp') {
      blob = await canvasToBlob(canvas, 'image/jpeg', OUTPUT_QUALITY);
      outExt = 'jpg';
      outMime = 'image/jpeg';
    }

    if (!blob) return file;
    if (scale === 1 && blob.size >= file.size) return file;

    const baseName = file.name.replace(/\.[^/.]+$/, '');
    return new File([blob], `${baseName}.${outExt}`, {
      type: outMime,
      lastModified: Date.now(),
    });
  } catch {
    return file;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}