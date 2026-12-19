import { years } from './data';

const COUNTER_ID = 115211632;
const KEY = 'sudeeneess-analytics-consent-v2';
const LIFETIME = 180 * 24 * 60 * 60 * 1000;
const OPT_OUT = 'disableYaCounter115211632';
type Choice = 'accepted' | 'declined';
type MetrikaWindow = Window & {
  ym?: ((...args: unknown[]) => void) & { a?: unknown[][]; l?: number };
  disableYaCounter115211632?: boolean;
};
const w = window as MetrikaWindow;
let allowed = false;
let started = false;
let loaded = false;
let script: HTMLScriptElement | undefined;
w[OPT_OUT] = true;

export function readConsent(): Choice | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const value = JSON.parse(raw);
    if ((value.choice === 'accepted' || value.choice === 'declined') &&
        Number.isFinite(value.expires) && value.expires > Date.now()) return value.choice;
    localStorage.removeItem(KEY);
  } catch { /* storage disabled or invalid data: default to no analytics */ }
  return null;
}
export function saveConsent(choice: Choice): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify({ choice, expires: Date.now() + LIFETIME }));
    return true;
  } catch { return false; }
}
export const consentStorageKey = KEY;

export function initAnalytics() {
  if (started || readConsent() !== 'accepted') return;
  allowed = true;
  started = true;
  w[OPT_OUT] = false;
  const queue: unknown[][] = [];
  w.ym = Object.assign((...args: unknown[]) => {
    if (allowed) queue.push(args);
  }, { a: queue, l: Date.now() });
  script = document.createElement('script');
  script.async = true;
  script.referrerPolicy = 'no-referrer';
  script.src = 'https://mc.yandex.ru/metrika/tag.js?id=115211632';
  script.onload = () => { loaded = true; };
  script.onerror = () => {
    allowed = false;
    started = false;
    w[OPT_OUT] = true;
    queue.length = 0;
    script?.remove();
    delete w.ym;
  };
  // No query strings, hashes, referrer URLs, or arbitrary user input.
  w.ym(COUNTER_ID, 'init', {
    defer: true,
    ssr: true,
    clickmap: false,
    trackLinks: false,
    trackHash: false,
    accurateTrackBounce: true,
    webvisor: false,
    disableYtm: true,
    sendTitle: false
  });
  w.ym(COUNTER_ID, 'hit', location.origin + location.pathname, { referer: '', title: '' });
  document.head.appendChild(script);
}

type Goal = 'resume_download' | 'project_open' | 'telegram_click' | 'github_click' | 'language_switch';
const projectNames = new Set(years.flatMap(y => y.projects.map(p => p.name[1])));
export function trackGoal(goal: Goal, params?: { language?: string; project?: string }) {
  if (!allowed || !started || !w.ym || readConsent() !== 'accepted') return;
  switch (goal) {
    case 'language_switch':
      if (params?.language === 'ru' || params?.language === 'en')
        w.ym(COUNTER_ID, 'reachGoal', goal, { language: params.language });
      break;
    case 'project_open':
      if (params?.project && projectNames.has(params.project))
        w.ym(COUNTER_ID, 'reachGoal', goal, { project: params.project });
      break;
    case 'resume_download': case 'telegram_click': case 'github_click':
      w.ym(COUNTER_ID, 'reachGoal', goal);
      break;
  }
}

// Only client-accessible Metrica state on this origin can be removed.
export function clearAnalyticsCookies() {
  const paths = new Set(['/', location.pathname, location.pathname.replace(/\/$/, ''),
    location.pathname.replace(/[^/]*$/, '')]);
  for (const cookie of document.cookie.split(';')) {
    const name = cookie.split('=')[0].trim();
    if (!/^_ym[\w-]*$/.test(name)) continue;
    for (const path of paths) {
      document.cookie = name + '=; Max-Age=0; Path=' + path;
      document.cookie = name + '=; Max-Age=0; Path=' + path + '; Domain=' + location.hostname;
    }
  }
  for (const storageName of ['localStorage', 'sessionStorage'] as const) {
    try {
      const storage = window[storageName];
      for (let i = storage.length - 1; i >= 0; i--) {
        const key = storage.key(i);
        if (key && /^_ym[\w.-]*$/.test(key)) storage.removeItem(key);
      }
    } catch { /* inaccessible storage */ }
  }
}

export function stopAnalytics(): boolean {
  const wasStarted = started;
  allowed = false;
  w[OPT_OUT] = true;
  if (w.ym?.a) w.ym.a.length = 0;
  if (loaded) {
    try { w.ym?.(COUNTER_ID, 'destruct'); } catch { /* reload also removes script */ }
  }
  script?.remove();
  script = undefined;
  started = false;
  loaded = false;
  delete w.ym;
  clearAnalyticsCookies();
  return wasStarted;
}
