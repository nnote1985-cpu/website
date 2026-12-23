export const SITE_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || '';

// Both responsive forms share one request. Never submit while verification is pending.
let captchaReady: Promise<void> | undefined;
export function loadCaptcha() {
  if (captchaReady) return captchaReady;
  captchaReady = new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    const fail = () => {
      clearTimeout(timer);
      script.remove();
      captchaReady = undefined;
      reject(new Error('reCAPTCHA unavailable'));
    };
    const timer = setTimeout(fail, 15000);
    const ready = () => window.grecaptcha.ready(() => {
      clearTimeout(timer);
      resolve();
    });
    if (typeof window.grecaptcha?.ready === 'function') return ready();
    script.src = 'https://www.google.com/recaptcha/api.js?render=' + SITE_KEY;
    script.async = true;
    script.onload = ready;
    script.onerror = fail;
    document.head.appendChild(script);
  });
  return captchaReady;
}
