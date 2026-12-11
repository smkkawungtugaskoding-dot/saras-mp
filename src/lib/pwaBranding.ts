import type { SchoolSettings } from '../types';

const PWA_BRANDING_CACHE_KEY = 'saras_pwa_branding_cache_v1';
const MAX_LOGO_DATA_LENGTH = 44000;

interface CachedPwaBranding {
  school_name?: string;
  logo_data?: string;
  apps_script_url?: string;
}

function hashString(input: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`.slice(0, 12);
}

export const DEFAULT_SCHOOL_LOGO_PATH = '/assets/aistudio/logo_mp_ov_250_0b94a013.jpg';
export const DEFAULT_SCHOOL_NAME = 'SMP Mardi Putera Surabaya';
export const DEFAULT_PRINCIPAL_NAME = 'Lina Maslihatin, S.Pt, M.Pd';

export function buildShortSchoolName(schoolName?: string): string {
  const clean = (schoolName || '').trim();
  if (!clean) return 'SMP Mardi Putera';
  if (/^smp\s+mardi\s+putera\s+surabaya$/i.test(clean)) {
    return 'SMP Mardi Putera';
  }
  const shortened = clean
    .replace(/\bSMP\s+Negeri\b/gi, 'SMPN')
    .replace(/\bSMA\s+Negeri\b/gi, 'SMAN')
    .replace(/\bSMK\s+Negeri\b/gi, 'SMKN')
    .replace(/\bSD\s+Negeri\b/gi, 'SDN')
    .replace(/\bMTs\s+Negeri\b/gi, 'MTsN')
    .replace(/\bMA\s+Negeri\b/gi, 'MAN')
    .replace(/\bSMP\s+Islam\b/gi, 'SMPI')
    .replace(/\bSMP\s+Swasta\b/gi, 'SMPS')
    .trim();
  if (shortened.length <= 16) return shortened;
  return shortened.slice(0, 15).trim();
}

export function computeBrandingRevision(schoolName?: string, logoData?: string): string {
  const cleanName = (schoolName || '').trim();
  const cleanLogo = (logoData || '').trim();
  if (!cleanLogo && !cleanName) {
    return 'default';
  }
  return hashString(`${cleanName}\n${cleanLogo}`);
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Gagal membaca gambar logo.'));
    img.src = src;
  });
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Gagal membaca file gambar.'));
      }
    };
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.readAsDataURL(file);
  });
}

function renderSquarePngFromImage(
  img: HTMLImageElement,
  size: number,
  options: { whiteBackground?: boolean; paddingRatio?: number } = {}
): string {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  if (options.whiteBackground) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, size, size);
  } else {
    ctx.clearRect(0, 0, size, size);
  }

  const padding = size * (options.paddingRatio ?? 0.04);
  const avail = size - padding * 2;
  const srcW = img.naturalWidth || img.width || size;
  const srcH = img.naturalHeight || img.height || size;
  const scale = Math.min(avail / srcW, avail / srcH);
  const drawW = srcW * scale;
  const drawH = srcH * scale;
  const dx = (size - drawW) / 2;
  const dy = (size - drawH) / 2;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, dx, dy, drawW, drawH);
  return canvas.toDataURL('image/png');
}

/**
 * Normalizes any uploaded JPEG/JPG/PNG logo into a clean square PNG data URL
 * sized cleanly for both Google Sheets storage (<= 50k chars) and crisp PWA icons.
 */
export async function normalizeLogoToSquarePngDataUrl(source: File | string): Promise<string> {
  const rawDataUrl = typeof source === 'string' ? source : await readFileAsDataUrl(source);
  if (!rawDataUrl) return '';
  const img = await loadImageElement(rawDataUrl);

  const candidateSizes = [256, 192, 160, 128];
  let best = '';
  for (const size of candidateSizes) {
    const rendered = renderSquarePngFromImage(img, size, {
      whiteBackground: false,
      paddingRatio: 0.02,
    });
    best = rendered;
    if (rendered.length <= MAX_LOGO_DATA_LENGTH) {
      return rendered;
    }
  }
  return best;
}

function upsertHeadLink(rel: string, attrs: Record<string, string>, replaceElement = false): void {
  if (typeof document === 'undefined' || !document.head) return;
  const existing = document.head.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null;

  if (existing && !replaceElement) {
    const currentHref = existing.getAttribute('href') || '';
    if (currentHref === attrs.href && (!attrs.type || existing.getAttribute('type') === attrs.type)) {
      return;
    }
    Object.entries(attrs).forEach(([k, v]) => {
      if (v) existing.setAttribute(k, v);
      else existing.removeAttribute(k);
    });
    return;
  }

  if (existing && replaceElement) {
    if ((existing.getAttribute('href') || '') === attrs.href) {
      return;
    }
    existing.remove();
  }

  const link = document.createElement('link');
  link.setAttribute('rel', rel);
  Object.entries(attrs).forEach(([k, v]) => {
    if (v) link.setAttribute(k, v);
  });
  document.head.appendChild(link);
}

let activeIconRenderToken = 0;

function readCachedBranding(): CachedPwaBranding | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(PWA_BRANDING_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedPwaBranding;
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

function saveCachedBranding(branding: CachedPwaBranding): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      PWA_BRANDING_CACHE_KEY,
      JSON.stringify({
        school_name: branding.school_name || '',
        logo_data: branding.logo_data || '',
        apps_script_url: branding.apps_script_url || '',
      })
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function applyDynamicPwaBranding(settings?: Partial<SchoolSettings> | null): void {
  if (typeof document === 'undefined') return;

  const effective = settings
    ? {
        school_name: settings.school_name || '',
        logo_data: settings.logo_data || '',
        apps_script_url: settings.apps_script_url || '',
      }
    : readCachedBranding();

  if (!effective) return;

  if (settings) {
    saveCachedBranding(effective);
  }

  const schoolName = (effective.school_name || DEFAULT_SCHOOL_NAME).trim();
  const logoData = (effective.logo_data || '').trim() || DEFAULT_SCHOOL_LOGO_PATH;
  const gasUrl = (effective.apps_script_url || '').trim();
  const revision = computeBrandingRevision(schoolName, effective.logo_data || '');
  const shortName = buildShortSchoolName(schoolName);

  document.title = schoolName
    ? `${schoolName} — SARAS`
    : 'SMP Mardi Putera Surabaya — SARAS';

  const appleTitleMeta = document.head?.querySelector('meta[name="apple-mobile-web-app-title"]');
  if (appleTitleMeta) {
    appleTitleMeta.setAttribute('content', shortName);
  }

  const gasSuffix =
    gasUrl && (gasUrl.startsWith('https://script.google.com/') || gasUrl.startsWith('https://script.googleusercontent.com/'))
      ? `&gas=${encodeURIComponent(gasUrl)}`
      : '';

  const manifestHref = `/api/manifest.webmanifest?v=${revision}${gasSuffix}`;
  upsertHeadLink('manifest', { href: manifestHref }, true);

  upsertHeadLink('apple-touch-icon', {
    sizes: '180x180',
    href: `/api/school-icon?size=180&purpose=apple&v=${revision}${gasSuffix}`,
  });

  const renderToken = ++activeIconRenderToken;
  void loadImageElement(logoData)
    .then((img) => {
      if (renderToken !== activeIconRenderToken) return;
      const faviconPng = renderSquarePngFromImage(img, 64, {
        whiteBackground: false,
        paddingRatio: 0.04,
      });
      if (faviconPng) {
        upsertHeadLink('icon', { type: 'image/png', sizes: '64x64', href: faviconPng });
      }
    })
    .catch(() => {
      if (renderToken !== activeIconRenderToken) return;
      upsertHeadLink('icon', {
        type: 'image/png',
        sizes: '192x192',
        href: `/api/school-icon?size=192&purpose=any&v=${revision}${gasSuffix}`,
      });
    });
}

export function restoreCachedPwaBranding(): void {
  const cached = readCachedBranding();
  if (cached) {
    applyDynamicPwaBranding(cached);
  }
}
