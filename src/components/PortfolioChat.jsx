import { useEffect, useId, useRef, useState } from 'react';
import { chatEndpoint, chatHistoryLimit, chatLanguage, chatMessageLimit, findChatFaq, materializeChatReply } from '../data/chat.js';
import { resume } from '../data/portfolio.js';
import './PortfolioChat.css';

export default function PortfolioChat() {
  const id = useId();
  const dialog = useRef(null);
  const transcript = useRef(null);
  const request = useRef(null);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [turns, setTurns] = useState([]);
  const [pending, setPending] = useState('');

  useEffect(() => () => request.current?.abort(), []);

  useEffect(() => {
    const viewport = window.visualViewport;
    if (!open || !viewport) return;
    const panel = dialog.current;
    function fitViewport() {
      panel.style.setProperty('--chat-height', `${viewport.height}px`);
      panel.style.setProperty('--chat-top', `${viewport.offsetTop}px`);
      panel.style.setProperty('--chat-bottom', `${Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop)}px`);
    }
    fitViewport();
    viewport.addEventListener('resize', fitViewport);
    viewport.addEventListener('scroll', fitViewport);
    return () => {
      viewport.removeEventListener('resize', fitViewport);
      viewport.removeEventListener('scroll', fitViewport);
    };
  }, [open]);

  useEffect(() => {
    if (open && (turns.length || pending)) transcript.current.scrollTop = transcript.current.scrollHeight;
  }, [open, turns, pending]);

  function close() {
    if (dialog.current?.open) return;
    request.current?.abort();
    request.current = null;
    if (pending) setDraft((value) => value || pending);
    setPending('');
    setOpen(false);
  }

  async function ask(value, fromForm = false) {
    const question = value.trim();
    if (!question || request.current || !dialog.current?.open) return;
    if (fromForm) setDraft('');
    const faq = findChatFaq(question);
    const unavailable = () => materializeChatReply({ language: chatLanguage(question), unavailable: true });
    if (faq || import.meta.env.DEV) {
      setTurns((previous) => [...previous, { question, reply: faq ?? unavailable() }]);
      return;
    }

    const controller = new AbortController();
    request.current = controller;
    setPending(question);
    let reply;
    try {
      const response = await fetch(chatEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(9500)]),
        body: JSON.stringify({ question, history: turns.slice(-chatHistoryLimit).map((turn) => turn.question) }),
      });
      reply = await response.json();
      if (typeof reply?.text !== 'string' || !Array.isArray(reply.sources)) reply = unavailable();
    } catch {
      reply = unavailable();
    }
    if (controller.signal.aborted || request.current !== controller || !dialog.current?.open) return;
    request.current = null;
    setPending('');
    setTurns((previous) => [...previous, { question, reply }]);
  }

  function followSource(event, source) {
    if (source.download || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    dialog.current.close();
  }

  return (
    <>
      <div className="portfolio-chat-launch-row">
        <button type="button" className="portfolio-chat-launch" aria-haspopup="dialog" aria-controls={id}
          onClick={() => { dialog.current.showModal(); setOpen(true); }}>Ask about Rafi</button>
      </div>
      <dialog className="portfolio-chat" id={id} ref={dialog} aria-labelledby={`${id}-title`}
        closedby="any" data-lenis-prevent="" onClose={close}>
        <header className="portfolio-chat-header">
          <h1 id={`${id}-title`}>Ask about Rafi</h1>
          <form method="dialog">
            <button type="submit" className="portfolio-chat-close" aria-label="Close chat">
              <span aria-hidden="true">×</span>
            </button>
          </form>
        </header>
        <div className="portfolio-chat-actions">
          <button type="button" aria-disabled={Boolean(pending)} onClick={() => void ask('Experience')}>Experience</button>
          <button type="button" aria-disabled={Boolean(pending)} onClick={() => void ask('Projects')}>Projects</button>
          <a href={resume.url} download={resume.fileName}>Download CV</a>
        </div>
        <div className="portfolio-chat-scroll" ref={transcript}>
          <p className="portfolio-chat-intro">Ask about Rafi’s education, work, or projects in English or Indonesian.</p>
          <div className="portfolio-chat-log" role="log" aria-label="Conversation">
            {turns.map(({ question, reply }, index) => (
              <div className="portfolio-chat-turn" key={index}>
                <p className="portfolio-chat-question">{question}</p>
                <div className="portfolio-chat-reply" lang={reply.language}>
                  <p>{reply.text}</p>
                  <div className="portfolio-chat-sources">
                    {reply.sources.map((source) => (
                      <a key={source.href} href={source.href} download={source.download}
                        lang={source.label === 'Unduh CV' ? 'id' : 'en'} onClick={(event) => followSource(event, source)}>{source.label}</a>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
          {pending && <p className="portfolio-chat-question">{pending}</p>}
          <p className="portfolio-chat-status" role="status">{pending && 'Looking up portfolio details…'}</p>
        </div>
        <form className="portfolio-chat-form" onSubmit={(event) => { event.preventDefault(); void ask(draft, true); }}>
          <div className="portfolio-chat-input-row">
            <label className="sr-only" htmlFor={`${id}-message`}>Your question</label>
            <input id={`${id}-message`} value={draft} onChange={(event) => setDraft(event.target.value)}
              maxLength={chatMessageLimit} enterKeyHint="send" placeholder="Ask a question" autoComplete="off" />
            <button type="submit" aria-disabled={!draft.trim() || Boolean(pending)}>Send</button>
          </div>
          <p>Please leave out private information.</p>
        </form>
      </dialog>
    </>
  );
}
