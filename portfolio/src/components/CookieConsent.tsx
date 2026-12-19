import { useEffect, useRef, useState } from 'react';
import { initAnalytics, stopAnalytics, readConsent, saveConsent, consentStorageKey } from '../analytics';
import './CookieConsent.css';

export default function CookieConsent({ lang }: { lang: 'ru' | 'en' }) {
  const [consent, setConsent] = useState(readConsent);
  const [open, setOpen] = useState(() => !readConsent());
  const [error, setError] = useState(false);
  const blocked = useRef(false);
  const ru = lang === 'ru';
  const policy = import.meta.env.BASE_URL + (ru ? 'privacy.html' : 'privacy-en.html');

  useEffect(() => {
    // All analytics remains off unless a valid choice is stored.
    if (consent === 'accepted') initAnalytics();
    else stopAnalytics();
  }, [consent]);

  useEffect(() => {
    function sync() {
      if (blocked.current) return;
      const choice = readConsent();
      if (choice !== 'accepted') {
        const running = stopAnalytics();
        setConsent(choice);
        if (running) window.location.reload();
        else if (!choice) setOpen(true);
      } else setConsent(choice);
    }
    function onStorage(e: StorageEvent) {
      if (e.key === consentStorageKey || e.key === null) sync();
    }
    window.addEventListener('storage', onStorage);
    window.addEventListener('focus', sync);
    const timer = window.setInterval(sync, 60000);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('focus', sync);
      window.clearInterval(timer);
    };
  }, []);

  function choose(value: 'accepted' | 'declined') {
    const saved = saveConsent(value);
    setError(!saved);
    blocked.current = !saved;
    if (!saved) {
      stopAnalytics();
      setConsent(null);
      return;
    }
    setConsent(value);
    setOpen(false);
    if (value === 'declined' && stopAnalytics()) window.location.reload();
  }

  return <>
    {open && <aside id="analytics-panel" className="cookie-consent" aria-label={ru ? 'Настройки аналитики' : 'Analytics settings'}>
      <h3>{ru ? 'Аналитика сайта' : 'Website analytics'}</h3>
      <p>{ru
        ? 'С вашего разрешения Яндекс Метрика использует cookies и данные о посещении для статистики. Отказ не ограничивает доступ к сайту.'
        : 'With your permission, Yandex Metrica uses cookies and visit data for statistics. Declining does not restrict access to the site.'}</p>
      <p className="cookie-privacy"><a href={policy}>{ru ? 'Политика конфиденциальности' : 'Privacy policy'}</a></p>
      {error && <p role="alert">{ru ? 'Не удалось сохранить выбор. Аналитика отключена.' : 'Unable to save your choice. Analytics is disabled.'}</p>}
      <div className="cookie-actions">
        <button type="button" onClick={() => choose('declined')}>{ru ? 'Отклонить' : 'Decline'}</button>
        <button type="button" onClick={() => choose('accepted')}>{ru ? 'Разрешить' : 'Allow'}</button>
      </div>
    </aside>}
    <button type="button" aria-expanded={open} aria-controls={open ? 'analytics-panel' : undefined}
      className="cookie-settings" onClick={() => setOpen(!open)}>
      {ru ? 'Настройки аналитики' : 'Analytics settings'}
    </button>
  </>;
}
