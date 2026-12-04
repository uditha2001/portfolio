import { useEffect, useState } from 'react';

export const introduction = [
  'Hello, fellow galaxy members!',
  "I'm Uditha Imesh, a software developer.",
  'Would you like to explore my universe and get to know more about me?'
];

export function ThoughtBubble({ lines, active = true, reducedMotion = false, onFinish, onSkip, children }) {
  const [index, setIndex] = useState(0);
  const [letters, setLetters] = useState(0);
  const [manual, setManual] = useState(false);
  const message = lines[index];
  const last = index === lines.length - 1;
  const typing = lines.length > 1 && !reducedMotion && letters < message.length;

  function next() {
    setLetters(0);
    setIndex(i => Math.min(i + 1, lines.length - 1));
  }

  useEffect(() => {
    if (!active) return;
    if (typing) {
      const delay = /[,.!?]/.test(message[letters - 1] || ' ') ? 95 : 22;
      const timer = setTimeout(() => setLetters(n => n + 1), delay);
      return () => clearTimeout(timer);
    }
    if (last) {
      onFinish?.();
    } else if (!manual && !reducedMotion) {
      const dwell = Math.max(2600, message.split(/\s+/).length * 360);
      const timer = setTimeout(next, dwell);
      return () => clearTimeout(timer);
    }
  }, [active, typing, letters, message, last, manual, reducedMotion, onFinish, lines.length]);

  return <section className="thought" aria-label="Astronaut dialogue">
    <div className="thought-puffs" aria-hidden="true"><i/><i/><i/></div>
    <div className="thought-frame"><div className="thought-content">
      <div className="transmission-header">
        <span className="transmission-speaker"><span className="voice-bars" aria-hidden="true"><i/><i/><i/><i/></span>Uditha Imesh</span>
        {lines.length > 1 && <span className="message-count" aria-label={`Message ${index + 1} of ${lines.length}`}>{index + 1} / {lines.length}</span>}
      </div>
      <div className="thought-lines" key={index} aria-hidden="true">
        <p data-message={message}><span>{typing ? message.slice(0,letters) : message}{typing && <span className="typing-cursor"/>}</span></p>
      </div>
      <div role="status" aria-atomic="true" className="sr-only">{message}</div>
      {(typing || !last) && <div className="thought-actions">
        <button onClick={() => { setManual(true); if (typing) setLetters(message.length); else next(); }}>
          {typing ? 'Show message' : 'Next message'}
        </button>
        {onSkip && <button className="skip-message" onClick={onSkip}>Skip to choice</button>}
      </div>}
      {!typing && last && children}
    </div></div>
  </section>;
}
