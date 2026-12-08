// Original mono recording with three regions: ambient loop, tablet taps, selection.
const ambientEnd = 28;
const tapLength = .24;
const selectionLength = .35;

export function createPortfolioAudio() {
  const controller = new AbortController();
  let context, master, recording, loading, ambient;
  let cues = [];
  let enabled = false, disposed = false, unlocking = false;
  const gestures = ['pointerup', 'keydown', 'click'];

  function listenForGesture(listen) {
    for (const type of gestures) {
      if (listen) document.addEventListener(type, unlock, true);
      else document.removeEventListener(type, unlock, true);
    }
  }

  function stopCues() {
    for (const cue of cues) {
      cue.onended = null;
      cue.stop();
      cue.disconnect();
    }
    cues = [];
  }

  function source() {
    const node = context.createBufferSource();
    node.buffer = recording;
    node.connect(master);
    return node;
  }

  async function loadRecording() {
    const response = await fetch('./terralis.wav', {signal: controller.signal});
    if (!response.ok) throw new Error('Audio is unavailable');
    return context.decodeAudioData(await response.arrayBuffer());
  }

  async function unlock(event) {
    if (!enabled || disposed || document.hidden) return;
    if (unlocking) {
      // A resume requested during preference restoration can await a real gesture.
      if (event?.isTrusted && context?.state === 'suspended') void context.resume().catch(() => {});
      return;
    }
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    unlocking = true;
    try {
      if (!context) {
        context = new Audio({latencyHint: 'balanced'});
        master = context.createGain();
        master.gain.value = .12;
        master.connect(context.destination);
      }
      if (context.state !== 'running') await context.resume();
      if (!enabled || disposed || document.hidden) return;
      if (!recording) {
        loading ??= loadRecording();
        recording = await loading;
      }
      if (!enabled || disposed || document.hidden) return;
      if (!ambient) {
        ambient = source();
        ambient.loop = true;
        ambient.loopEnd = ambientEnd;
        ambient.start();
      }
      listenForGesture(false);
    } catch {
      loading = undefined;
      if (enabled && !disposed) listenForGesture(true);
    } finally {
      unlocking = false;
    }
  }

  function sync() {
    if (!enabled || document.hidden) {
      listenForGesture(false);
      stopCues();
      if (context) void context.suspend().catch(() => {});
      return;
    }
    listenForGesture(true);
    if (context || !navigator.userActivation || navigator.userActivation.hasBeenActive) void unlock();
  }

  document.addEventListener('visibilitychange', sync, {signal: controller.signal});
  return {
    setEnabled(value) {
      if (disposed) return;
      enabled = value;
      sync();
    },
    select() {
      if (!enabled || disposed || !ambient || context.state !== 'running' || document.hidden) return;
      stopCues();
      const start = context.currentTime;
      for (const [offset, length, delay] of [[ambientEnd, tapLength, 0], [ambientEnd + tapLength, selectionLength, .08]]) {
        const cue = source();
        cues.push(cue);
        cue.onended = () => {
          cue.disconnect();
          cues = cues.filter(node => node !== cue);
        };
        cue.start(start + delay, offset, length);
      }
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      controller.abort();
      listenForGesture(false);
      stopCues();
      ambient?.stop();
      ambient?.disconnect();
      master?.disconnect();
      if (context) void context.close().catch(() => {});
    }
  };
}
