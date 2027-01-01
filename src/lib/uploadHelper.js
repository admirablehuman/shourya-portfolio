// Compresses uploaded images on an offscreen canvas so they stay comfortably inside Firestore doc limits.
export async function compressImageToDataUrl(file, maxWidth = 1000, quality = 0.8) {
  if (!file || !file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (PNG, JPG, or WebP).');
  }

  const bitmap = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported image format.'));
      img.onload = () => resolve(img);
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });

  const ratio = bitmap.width > maxWidth ? maxWidth / bitmap.width : 1;
  const width = Math.max(1, Math.round(bitmap.width * ratio));
  const height = Math.max(1, Math.round(bitmap.height * ratio));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(bitmap, 0, 0, width, height);

  let dataUrl = canvas.toDataURL('image/webp', quality);
  if (!dataUrl.startsWith('data:image/webp')) {
    dataUrl = canvas.toDataURL('image/jpeg', quality);
  }
  if (dataUrl.length > 380_000) {
    dataUrl = canvas.toDataURL('image/jpeg', 0.62);
  }
  if (dataUrl.length > 440_000) {
    throw new Error('Image is still too large after compression. Try a smaller image or paste an HTTPS link.');
  }
  return dataUrl;
}

export async function readSmallPdfToDataUrl(file) {
  if (!file || file.type !== 'application/pdf') {
    throw new Error('Please select a PDF file.');
  }
  if (file.size > 380_000) {
    throw new Error('PDF is larger than 380 KB. Host it on Google Drive/GitHub and paste the public HTTPS link instead.');
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read PDF file.'));
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(file);
  });
}

export async function compressLogoToDataUrl(file) {
  if (!file || !file.type.startsWith('image/')) {
    throw new Error('Please choose a valid logo image (PNG, JPG, or WebP).');
  }
  const dataUrl = await compressImageToDataUrl(file, 256, 0.85);
  if (dataUrl.length > 145_000) {
    throw new Error('Logo image is too large (max ~140 KB after compression). Try a simpler square logo or HTTPS link.');
  }
  return dataUrl;
}

export function isAllowedHref(url) {
  if (!url || typeof url !== 'string') return false;
  return (
    (url.startsWith('/') && !url.startsWith('//')) ||
    url.startsWith('https://') ||
    url.startsWith('data:application/pdf;base64,')
  );
}

export function resolveAssetUrl(url) {
  if (!url || typeof url !== 'string') return '';
  if (url.startsWith('/') && !url.startsWith('//')) {
    const base = (typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL) || '/';
    return `${base.replace(/\/$/, '')}${url}`;
  }
  return url;
}

export function isStaticGitHubPages() {
  return typeof window !== 'undefined' && window.location.hostname.endsWith('.github.io');
}

export const API_BASE =
  typeof window !== 'undefined' &&
  (window.location.hostname.endsWith('.github.io') || window.location.protocol === 'file:')
    ? 'https://shourya-portfolio-891593086078.asia-east1.run.app'
    : '';


