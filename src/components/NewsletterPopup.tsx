import { useEffect, useRef, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X, Mail } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { NewsletterSignup } from './NewsletterSignup';
import { supabase } from '@/integrations/supabase/client';
import { dismissPopup, loadPopupHistory, popupAllowed, popupDue, popupSuppressed, POPUP_SESSION_KEY, savePopupHistory } from '@/lib/newsletter-popup';

// Also caps display if storage is blocked, across route changes and remounts.
let shownThisLoad = false;
const track = (event: string, path: string) => window.__lovableEvents?.track?.(`project.${event}`, {path});

export const NewsletterPopup = () => {
  const {t} = useTranslation('pages');
  const {pathname} = useLocation();
  const [open, setOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  useEffect(() => {
    if (!submitted) return;
    const timer = setTimeout(() => setOpen(false), 2500);
    return () => clearTimeout(timer);
  }, [submitted]);
  const [small, setSmall] = useState(false);
  const previousFocus = useRef<HTMLElement | null>(null);
  const completed = useRef(false);
  useEffect(() => {
    const media = window.matchMedia('(max-width: 640px)');
    const update = () => setSmall(media.matches);
    update(); media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    setOpen(false);
    if (!popupAllowed(pathname) || shownThisLoad) return;
    let active = true, signedIn = true;
    void supabase.auth.getSession().then(({data}) => { signedIn = !!data.session; });
    const {data: auth} = supabase.auth.onAuthStateChange((_event, session) => {signedIn = !!session; if (session) setOpen(false);});
    let visibleMs = 0, last = performance.now();
    const check = (exit = false) => {
      const now = performance.now();
      if (document.visibilityState === 'visible') visibleMs += now - last;
      last = now;
      if (!active || document.visibilityState !== 'visible' || signedIn || shownThisLoad) return;
      let sessionShown = false;
      const history = loadPopupHistory();
      try {
        sessionShown = sessionStorage.getItem(POPUP_SESSION_KEY) === '1';
        // Legacy suppression remains honored; newer entries expire after 365 days.
        if (!history.subscribedAt && localStorage.getItem('ml_newsletter_subscribed') === '1') return;
        if (sessionStorage.getItem('ml_newsletter_popup_dismissed') === '1') return;
      } catch { /* storage blocked */ }
      if (popupSuppressed(history, sessionShown)) return;
      if (document.querySelector('[role="dialog"], [aria-modal="true"], [data-cookie-notice="open"]')) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const depth = max > 0 ? window.scrollY / max : 0;
      if (!popupDue(visibleMs, depth, exit)) return;
      previousFocus.current = document.activeElement as HTMLElement;
      shownThisLoad = true; completed.current = false;
      try { sessionStorage.setItem(POPUP_SESSION_KEY, '1'); } catch { /* blocked */ }
      setOpen(true); track('popup_shown', pathname);
    };
    const onScroll = () => check();
    const onVisibility = () => {last = performance.now();};
    const onExit = (event: MouseEvent) => {if (event.clientY <= 0 && window.matchMedia('(pointer: fine)').matches) check(true);};
    const timer = window.setInterval(check, 1000);
    window.addEventListener('scroll', onScroll, {passive: true});
    document.addEventListener('visibilitychange', onVisibility);
    document.addEventListener('mouseleave', onExit);
    return () => {
      active = false; clearInterval(timer); auth.subscription.unsubscribe();
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibility);
      document.removeEventListener('mouseleave', onExit);
    };
  }, [pathname]);

  const close = () => {
    if (!completed.current) { savePopupHistory(dismissPopup(loadPopupHistory())); track('popup_dismiss', pathname); }
    setOpen(false);
  };

  return <Dialog.Root open={open} onOpenChange={value => {if (!value) close();}} modal={!small}>
    <Dialog.Portal>
      {small ? <div aria-hidden onClick={close} className="fixed inset-0 z-50 bg-foreground/20" /> : <Dialog.Overlay className="fixed inset-0 z-50 bg-foreground/55 backdrop-blur-sm" />}
      <Dialog.Content
        onOpenAutoFocus={event => {event.preventDefault(); document.getElementById('popup-newsletter-email')?.focus();}}
        onCloseAutoFocus={event => {event.preventDefault(); previousFocus.current?.focus({preventScroll: true});}}
        onInteractOutside={event => {if (small) event.preventDefault();}}
        onKeyDown={event => {
          if (event.key !== 'Tab') return;
          const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('button:not(:disabled),input:not(:disabled),a[href]')).filter(el => el.offsetParent !== null);
          const first = controls[0], last = controls[controls.length - 1];
          if (event.shiftKey && document.activeElement === first) {event.preventDefault();last?.focus();}
          else if (!event.shiftKey && document.activeElement === last) {event.preventDefault();first?.focus();}
        }}
        className="fixed inset-x-0 bottom-0 z-50 max-h-[78vh] overflow-y-auto rounded-t-3xl border border-border bg-card pb-[env(safe-area-inset-bottom)] shadow-card outline-none motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-4 motion-safe:duration-300 min-[641px]:inset-x-auto min-[641px]:bottom-auto min-[641px]:start-1/2 min-[641px]:top-1/2 min-[641px]:grid min-[641px]:w-[min(720px,92vw)] min-[641px]:-translate-x-1/2 min-[641px]:-translate-y-1/2 min-[641px]:grid-cols-[45%_55%] min-[641px]:rounded-3xl min-[641px]:rtl:translate-x-1/2">
        <div aria-hidden className="relative hidden flex-col justify-center overflow-hidden bg-band p-9 text-primary-foreground min-[641px]:flex">
          <span className="absolute -end-12 -top-16 h-56 w-56 rounded-full bg-accent/30 blur-3xl" />
          <Mail className="relative mb-6 h-9 w-9" />
          <p className="relative font-serif text-3xl leading-tight">{t('newsletterUi.popupTitle')}</p>
          <p className="relative mt-5 text-sm leading-7">{t('newsletterUi.popupNote')}</p>
        </div>
        <div className="relative px-6 pb-6 pt-12 min-[641px]:px-8 min-[641px]:py-12">
          <span aria-hidden className="absolute start-1/2 top-3 h-1 w-10 -translate-x-1/2 rounded-full bg-border min-[641px]:hidden" />
          <Dialog.Close aria-label={t('newsletterUi.closeAria')} className="absolute end-2 top-2 grid h-11 w-11 place-items-center rounded-full text-primary hover:bg-secondary focus-visible:ring-[3px] focus-visible:ring-ring"><X className="h-5 w-5" /></Dialog.Close>
          <p className="eyebrow mb-3">{t('newsletterUi.popupAria')}</p>
          <Dialog.Title className="font-serif text-2xl leading-tight">{t('newsletterUi.popupTitle')}</Dialog.Title>
          <Dialog.Description className="mb-5 mt-3 text-sm leading-7 text-muted-foreground">{t('newsletterUi.popupBody')}</Dialog.Description>
          <NewsletterSignup variant="popup" onSuccess={() => {completed.current = true; setSubmitted(true); track('popup_submit', pathname);}} />
          <p className="mt-4 text-xs leading-6 text-muted-foreground">{t('newsletterUi.popupNote')}</p>
          <button type="button" onClick={close} className="mt-2 min-h-11 w-full rounded-full text-sm text-primary underline focus-visible:ring-[3px] focus-visible:ring-ring">{t('newsletterUi.notNow')}</button>
        </div>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
};
