import { useEffect, useRef, useState } from 'react';
import { contact as localContact } from '../data/portfolio.js';
import { attachContactCopy } from '../lib/contactCopy.js';

function ContactArrow() {
  return <svg className="contact-arrow" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d="M5 19 19 5M5 5h14v14" /></svg>;
}

function Envelope() {
  return (
    <svg className="contact-envelope" viewBox="0 0 96 96" width="96" height="96" fill="none" aria-hidden="true" focusable="false">
      <path d="M13 36 48 12l35 24v43H13Z" fill="#a7ccdf" stroke="#688fa8" strokeWidth="1.4" strokeLinejoin="round" />
      <g className="contact-envelope-letter">
        <rect x="24" y="24" width="48" height="49" rx="5" fill="#f8fbfd" stroke="#93b5ca" />
        <path d="M34 37h28M34 46h20M34 55h25" stroke="#b6cfde" strokeWidth="2" strokeLinecap="round" />
      </g>
      <path className="contact-envelope-flap" d="m13 36 35 25 35-25" fill="#c9e3f1" stroke="#688fa8" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="m13 39 35 23 35-23v37a6 6 0 0 1-6 6H19a6 6 0 0 1-6-6Z" fill="#b9d9eb" stroke="#688fa8" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="m16 78 23-21m41 21L57 57" stroke="#8bafc5" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export default function Contact({ active = true, contact = localContact }) {
  const panel = useRef(null);
  const email = useRef(null);
  const copyButton = useRef(null);
  const bounds = useRef(null);
  const [feedback, setFeedback] = useState({ state: 'idle', message: '' });

  function resetPointer() {
    bounds.current = null;
    panel.current?.style.removeProperty('--contact-pointer-x');
    panel.current?.style.removeProperty('--contact-pointer-y');
  }
  function measurePointer() {
    const box = panel.current.getBoundingClientRect();
    bounds.current = { left: box.left + window.scrollX, top: box.top + window.scrollY, width: box.width, height: box.height };
  }
  function pointerEnter(event) {
    if (!active || event.pointerType !== 'mouse' || !window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return;
    measurePointer();
  }
  function pointerMove(event) {
    const box = bounds.current;
    if (!active || !box?.width || !box.height || event.pointerType !== 'mouse') return;
    const x = Math.max(0, Math.min(100, (event.clientX + window.scrollX - box.left) / box.width * 100));
    const y = Math.max(0, Math.min(100, (event.clientY + window.scrollY - box.top) / box.height * 100));
    panel.current.style.setProperty('--contact-pointer-x', x.toFixed(2) + '%');
    panel.current.style.setProperty('--contact-pointer-y', y.toFixed(2) + '%');
  }

  useEffect(() => {
    setFeedback({ state: 'idle', message: '' });
    if (!active) { resetPointer(); return; }
    const detach = attachContactCopy({ button: copyButton.current, target: email.current, onFeedback: setFeedback });
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(() => { if (bounds.current) measurePointer(); }) : undefined;
    observer?.observe(panel.current);
    return () => { detach(); observer?.disconnect(); resetPointer(); };
  }, [active, contact.email.address]);

  const channels = [{ name: 'WhatsApp', handle: contact.whatsapp.number, url: contact.whatsapp.url, icon: '/icons/contact-whatsapp.svg' }, ...contact.socials];
  return (
    <footer className="contact" id="contact" aria-labelledby="contact-heading" tabIndex={-1}
      onFocus={(event) => { if (event.target.matches(':focus-visible')) event.currentTarget.dataset.contactKeyboard = 'true'; }}>
      <div className="contact-content">
        <div className="contact-heading-row" data-contact-enter="heading">
          <h2 id="contact-heading">Let’s talk about your AI project.</h2>
          <p>New apps, AI integrations, or automation. Tell me about the problem you want to solve.</p>
        </div>
        <div className="contact-email-panel" ref={panel} data-copy-state={feedback.state} data-contact-enter="email"
          onPointerEnter={pointerEnter} onPointerMove={pointerMove} onPointerLeave={resetPointer}>
          <a className="contact-email" href={contact.email.url}>
            <Envelope />
            <span className="contact-email-copy"><span className="contact-email-caption">Send an email</span><span className="contact-email-address" id="contact-email-address" ref={email}>{contact.email.address}</span></span>
            <span className="contact-email-arrow"><ContactArrow /></span>
          </a>
          <div className="contact-email-tools">
            <p className="contact-copy-status" role="status" aria-atomic="true">{feedback.message}</p>
            <button className="contact-copy" ref={copyButton} type="button" command="--copy" commandfor="contact-email-address">
              <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
                {feedback.state === 'copied' ? <path d="m4 10 4 4 8-9" /> : <><rect x="6" y="6" width="11" height="11" rx="2" /><path d="M13 6V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h1" /></>}
              </svg>
              <span>{feedback.state === 'copied' ? 'Copied' : feedback.state === 'failed' ? 'Try again' : 'Copy email'}</span>
            </button>
          </div>
        </div>
        <ul className="contact-socials" role="list" data-contact-enter="socials">
          {channels.map((channel) => (
            <li key={channel.name}>
              <a className="contact-social" href={channel.url} target="_blank" rel="noopener noreferrer">
                <span className="contact-social-icon" aria-hidden="true"><img src={channel.icon} width="24" height="24" alt="" /></span>
                <span className="contact-channel-copy"><span className="contact-social-name">{channel.name}</span><span className="contact-handle">{channel.handle}</span></span>
                <span className="contact-social-arrow"><ContactArrow /></span>
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
        <div className="contact-footer" data-contact-enter="footer">
          <div className="contact-signature"><img src="/icons/rafi-mark.svg" width="36" height="36" alt="" /><div><p>Rahmat Rafi Indrayani</p><span>AI Engineer</span></div></div>
          <span className="contact-copyright">© {new Date().getFullYear()} Rafi</span>
          <a className="contact-top" href="#home">Back to top<span aria-hidden="true"><svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" focusable="false"><path d="M10 16V4m-5 5 5-5 5 5" /></svg></span></a>
        </div>
      </div>
    </footer>
  );
}
