// iOS-only adapter, injected before app.js by scripts/build-ios.mjs.
// The website never loads this file.
(() => {
  'use strict';
  const config = window.FAHM_NATIVE || {};
  const apiBase = config.apiBase || '';
  const CONSENT_KEY = 'fahm-ai-consent-v1';
  const originalFetch = window.fetch.bind(window);
  const english = () => document.documentElement.lang === 'en';
  const t = (ar, en) => (english() ? en : ar);
  document.documentElement.classList.add('native-ios');

  const jsonResponse = (body, status) =>
    new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

  function openDialog(build) {
    const dialog = document.createElement('dialog');
    dialog.className = 'native-dialog';
    dialog.setAttribute('translate', 'no');
    build(dialog);
    dialog.addEventListener('close', () => dialog.remove());
    document.body.append(dialog);
    dialog.showModal();
    return dialog;
  }
  const button = (label, className, onClick) => {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = className;
    el.textContent = label;
    el.onclick = onClick;
    return el;
  };

  function showPrivacy() {
    openDialog(dialog => {
      dialog.classList.add('native-privacy');
      const frame = document.createElement('iframe');
      frame.src = 'native/privacy.html';
      frame.title = t('سياسة الخصوصية', 'Privacy policy');
      dialog.append(button(t('إغلاق', 'Close'), 'secondary', () => dialog.close()), frame);
    });
  }

  // Apple guideline 5.1.2(i): ask before sending user content to third-party AI.
  let consentPromise;
  function ensureConsent() {
    if (localStorage.getItem(CONSENT_KEY) === 'yes') return Promise.resolve(true);
    consentPromise ||= new Promise(resolve => {
      let allowed = false;
      const dialog = openDialog(el => {
        const title = document.createElement('h2');
        title.textContent = t('مشاركة البيانات مع الذكاء الاصطناعي', 'Share data with AI services');
        const text = document.createElement('p');
        text.textContent = t(
          'للإجابة أو القراءة الصوتية يُرسل سؤالك ومقاطع النص أو الصور التي تحددها من ملفاتك إلى خادم فهم وإلى OpenRouter ومزوّدي النماذج لديه. لا ترسل معلومات شخصية أو حساسة. تعمل القراءة والكتب والمحاكاة دون هذه المشاركة.',
          'To answer or read aloud, your question and the text or images you select from your files are sent to the Fahm server, to OpenRouter and to its model providers. Do not send personal or sensitive information. Reading, books and simulations work without this.'
        );
        const actions = document.createElement('div');
        actions.className = 'dialog-actions';
        actions.append(
          button(t('أوافق', 'Allow'), 'primary', () => { allowed = true; dialog.close(); }),
          button(t('لا أوافق', 'Don’t allow'), 'secondary', () => dialog.close()),
          button(t('سياسة الخصوصية', 'Privacy policy'), 'text-button', showPrivacy)
        );
        el.append(title, text, actions);
      });
      dialog.addEventListener('close', () => {
        if (allowed) localStorage.setItem(CONSENT_KEY, 'yes');
        consentPromise = null;
        resolve(allowed);
      });
    });
    return consentPromise;
  }
  const declined = () => jsonResponse({ error: { message: t(
    'لم تتم الموافقة على مشاركة البيانات مع خدمة الذكاء الاصطناعي.',
    'Sharing data with the AI service was not allowed.') } }, 403);

  window.fetch = async (input, init = {}) => {
    const url = typeof input === 'string' || input instanceof URL ? String(input) : '';
    const method = (init.method || 'GET').toUpperCase();
    if (url.startsWith('/api/ai/')) {
      if (!apiBase) {
        return url === '/api/ai/config'
          ? jsonResponse({ enabled: false }, 200)
          : jsonResponse({ error: { message: t('مساعد الموقع غير مفعّل في هذا الإصدار.', 'The shared assistant is not enabled in this version.') } }, 503);
      }
      if (method === 'POST' && !(await ensureConsent())) return declined();
      init.signal?.throwIfAborted();
      return originalFetch(apiBase + url, { ...init, credentials: 'omit' });
    }
    if (method === 'POST' && url.startsWith('https://openrouter.ai/')) {
      if (!(await ensureConsent())) return declined();
      init.signal?.throwIfAborted();
    }
    return originalFetch(input, init);
  };

  // WKWebView ignores <a download>: save to the cache and open the share sheet.
  const toBase64 = blob => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1] || '');
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
  async function shareFile(blobPromise, name) {
    try {
      const { Filesystem, Share } = window.Capacitor.Plugins;
      const blob = await blobPromise;
      const path = 'exports/' + (name.replace(/[\/\\:]/g, '-') || 'fahm-file');
      const CHUNK = 3 * 256 * 1024; // multiple of 3, so every chunk is valid base64
      await Filesystem.writeFile({ path, directory: 'CACHE', recursive: true, data: await toBase64(blob.slice(0, CHUNK)) });
      for (let at = CHUNK; at < blob.size; at += CHUNK) {
        await Filesystem.appendFile({ path, directory: 'CACHE', data: await toBase64(blob.slice(at, at + CHUNK)) });
      }
      const { uri } = await Filesystem.getUri({ path, directory: 'CACHE' });
      await Share.share({ files: [uri] });
    } catch (error) {
      if (!/cancel/i.test(error?.message || '')) alert(t('تعذّر حفظ الملف.', 'Could not save the file.'));
    }
  }
  const originalClick = HTMLAnchorElement.prototype.click;
  const isDownload = a => a.hasAttribute('download') && /^(blob|data):/.test(a.href);
  HTMLAnchorElement.prototype.click = function () {
    if (!isDownload(this)) return originalClick.call(this);
    // Read the blob now, before the page revokes its URL.
    void shareFile(originalFetch(this.href).then(r => r.blob()), this.download);
  };
  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[download]');
    if (link && isDownload(link)) { event.preventDefault(); link.click(); }
  }, true);

  // Privacy controls inside the (re-rendered) settings screen.
  function addPrivacyControls() {
    const page = document.querySelector('#view .page.settings');
    if (!page || page.querySelector('.native-privacy-section')) return;
    const section = document.createElement('section');
    section.className = 'settings-section native-privacy-section';
    section.setAttribute('translate', 'no');
    const title = document.createElement('h2');
    title.textContent = t('الخصوصية والدعم', 'Privacy and support');
    const revoke = button(t('سحب الموافقة على الذكاء الاصطناعي', 'Withdraw AI consent'), 'secondary', () => {
      localStorage.removeItem(CONSENT_KEY);
      revoke.textContent = t('سُحبت الموافقة', 'Consent withdrawn');
    });
    section.append(title, button(t('سياسة الخصوصية', 'Privacy policy'), 'secondary', showPrivacy), revoke);
    if (config.supportEmail) {
      const mail = document.createElement('a');
      mail.href = 'mailto:' + config.supportEmail;
      mail.textContent = config.supportEmail;
      section.append(mail);
    }
    page.append(section);
  }
  document.addEventListener('DOMContentLoaded', () => {
    const view = document.getElementById('view');
    if (view) new MutationObserver(addPrivacyControls).observe(view, { childList: true, subtree: true });
  });
})();
