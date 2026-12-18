const VISITOR_ID_KEY = 'english-flashcards-visitor-id';
const SESSION_ID_KEY = 'english-flashcards-session-id';

const generateId = () => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `v-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
};

const getOrCreateStorageId = (storageType, key) => {
  try {
    const storage = storageType === 'local' ? window.localStorage : window.sessionStorage;
    const existing = storage.getItem(key);
    if (existing && existing.length >= 8 && existing.length <= 64) {
      return existing;
    }
    const fresh = generateId();
    storage.setItem(key, fresh);
    return fresh;
  } catch {
    return generateId();
  }
};

const detectDeviceType = (ua) => {
  if (!ua) return 'unknown';
  if (/iPad|Tablet|PlayBook|Silk|(Android(?!.*Mobile))/i.test(ua)) {
    return 'tablet';
  }
  if (/Mobi|Android|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua)) {
    return 'mobile';
  }
  return 'desktop';
};

const detectBrowser = (ua) => {
  if (!ua) return 'Other';
  if (/Edg\//i.test(ua)) return 'Edge';
  if (/OPR\/|Opera/i.test(ua)) return 'Opera';
  if (/Firefox\//i.test(ua)) return 'Firefox';
  if (/Chrome\//i.test(ua) && !/Edg\//i.test(ua)) return 'Chrome';
  if (/Safari\//i.test(ua) && !/Chrome\//i.test(ua)) return 'Safari';
  return 'Other';
};

const detectOS = (ua) => {
  if (!ua) return 'Other';
  if (/iPhone|iPad|iPod/i.test(ua)) return 'iOS';
  if (/Android/i.test(ua)) return 'Android';
  if (/Windows/i.test(ua)) return 'Windows';
  if (/Mac OS X|Macintosh/i.test(ua)) return 'macOS';
  if (/Linux/i.test(ua)) return 'Linux';
  return 'Other';
};

const truncate = (value, maxLength) => {
  if (!value || typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, maxLength);
};

export const buildVisitorPayload = () => {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
  const params =
    typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;

  let timezone = null;
  try {
    timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || null;
  } catch {
    timezone = null;
  }

  const screenResolution =
    typeof window !== 'undefined' && window.screen
      ? `${window.screen.width}x${window.screen.height}`
      : null;

  const pagePath =
    typeof window !== 'undefined'
      ? `${window.location.pathname}${window.location.search}` || '/'
      : '/';

  return {
    visitor_id: getOrCreateStorageId('local', VISITOR_ID_KEY),
    session_id: getOrCreateStorageId('session', SESSION_ID_KEY),
    page_path: truncate(pagePath, 500) || '/',
    referrer: typeof document !== 'undefined' ? truncate(document.referrer, 500) : null,
    utm_source: params ? truncate(params.get('utm_source'), 100) : null,
    utm_medium: params ? truncate(params.get('utm_medium'), 100) : null,
    utm_campaign: params ? truncate(params.get('utm_campaign'), 100) : null,
    device_type: detectDeviceType(ua),
    browser: truncate(detectBrowser(ua), 64),
    os: truncate(detectOS(ua), 64),
    language:
      typeof navigator !== 'undefined' ? truncate(navigator.language, 32) : null,
    timezone: truncate(timezone, 64),
    screen_resolution: truncate(screenResolution, 32),
    user_agent: truncate(ua, 512),
  };
};
