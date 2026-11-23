export function attachContactCopy({ button, target, onFeedback }, browser = window, page = document) {
  const nativeCommand = 'CommandEvent' in browser;
  let attached = true;
  let request = 0;
  let timer;
  let lastMessage = '';

  function reset() {
    request++;
    browser.clearTimeout(timer);
    timer = undefined;
    if (attached) onFeedback({ state: 'idle', message: '' });
  }

  async function copy() {
    browser.clearTimeout(timer);
    const current = ++request;
    onFeedback({ state: 'copying', message: '' });
    let copied = false;
    try {
      await browser.navigator.clipboard.writeText((target.innerText ?? target.textContent).trim());
      copied = true;
    } catch { /* The mailto link remains usable when clipboard access is unavailable. */ }
    if (!attached || current !== request) return;
    let message = copied ? 'Email address copied.' : 'Copy failed. Use the email link above.';
    if (message === lastMessage) message += '\u00a0';
    lastMessage = message;
    onFeedback({ state: copied ? 'copied' : 'failed', message });
    timer = browser.setTimeout(reset, 2400);
  }

  function command(event) {
    if (event.command === '--copy' && event.source === button) copy();
  }
  function visibility() { if (page.visibilityState === 'hidden') reset(); }

  if (nativeCommand) target.addEventListener('command', command);
  else button.addEventListener('click', copy);
  page.addEventListener('visibilitychange', visibility);
  return () => {
    attached = false;
    request++;
    browser.clearTimeout(timer);
    target.removeEventListener('command', command);
    button.removeEventListener('click', copy);
    page.removeEventListener('visibilitychange', visibility);
  };
}
