"use client";

import * as React from "react";
import { Mic, Square } from "lucide-react";
import { cn } from "../../lib/cn";
import { startPixelGlow, type PixelGlowState } from "./pixel-glow";
import styles from "./dictation.module.css";

// The Web Speech API is not in every DOM lib; this is the slice of it the component uses.
interface RecognitionAlternative {
  transcript: string;
}
interface RecognitionResult {
  readonly isFinal: boolean;
  readonly 0: RecognitionAlternative;
}
interface RecognitionEvent {
  readonly resultIndex: number;
  readonly results: ArrayLike<RecognitionResult>;
}
interface Recognition {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: RecognitionEvent) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
}
type RecognitionCtor = new () => Recognition;

function recognitionCtor(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export type DictationStatus = "idle" | "starting" | "listening" | "unsupported" | "denied" | "offline" | "error";

export interface DictationProps {
  /** Called with each finished phrase, as soon as the browser settles on it. */
  onTranscript?: (text: string) => void;
  /** Called when listening starts or stops. */
  onListeningChange?: (listening: boolean) => void;
  /** The spoken language, as a BCP 47 tag. Default: the page's language, then the browser's. */
  lang?: string;
  /** Accessible name of the region. Default "Dictation". */
  label?: string;
  /** Shown before anything is said. */
  placeholder?: string;
  startLabel?: string;
  stopLabel?: string;
  className?: string;
  style?: React.CSSProperties;
}

const BANDS = 40;

const MESSAGES: Partial<Record<DictationStatus, string>> = {
  starting: "Starting…",
  listening: "Listening",
  unsupported: "Dictation isn't available in this browser. Try Chrome, Edge or Safari.",
  denied: "Microphone access is blocked. Allow it for this site to dictate.",
  offline: "Couldn't reach the browser's speech service. Check your connection and try again.",
  error: "Dictation stopped unexpectedly. Try again.",
};

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/**
 * Speech to text in the GlowPrompt style: a dark card whose rainbow pixel equalizer follows your
 * microphone while you talk, with the words appearing as they're recognised. Uses the browser's
 * speech recognition and asks for the microphone only when you press the button.
 */
export function Dictation({
  onTranscript,
  onListeningChange,
  lang,
  label = "Dictation",
  placeholder = "Press the microphone and start talking.",
  startLabel = "Start dictation",
  stopLabel = "Stop dictation",
  className,
  style,
}: DictationProps) {
  const [status, setStatus] = React.useState<DictationStatus>("idle");
  const [finalText, setFinalText] = React.useState("");
  const [interim, setInterim] = React.useState("");
  const [elapsed, setElapsed] = React.useState(0);
  const pixels = React.useRef<HTMLCanvasElement>(null);
  const glow = React.useRef<HTMLCanvasElement>(null);
  const analyser = React.useRef<AnalyserNode | null>(null);
  const bins = React.useRef<Uint8Array<ArrayBuffer> | null>(null);
  const levels = React.useRef(new Float32Array(BANDS));
  const session = React.useRef<{ stop: () => void } | null>(null);
  const statusRef = React.useRef(status);
  const callbacks = React.useRef({ onTranscript, onListeningChange });
  React.useEffect(() => {
    statusRef.current = status;
    callbacks.current = { onTranscript, onListeningChange };
  });

  React.useEffect(() => {
    if (!recognitionCtor() || !navigator.mediaDevices?.getUserMedia) setStatus("unsupported");
  }, []);

  React.useEffect(() => {
    const canvas = pixels.current;
    if (!canvas) return;
    return startPixelGlow(canvas, glow.current, (): PixelGlowState => {
      const node = analyser.current;
      const buf = bins.current;
      if (statusRef.current === "listening" && node && buf) {
        node.getByteFrequencyData(buf);
        // Voices sit in the low bins: spread them on a log scale, and lift the quieter highs,
        // so speech moves the whole width rather than the left edge.
        const span = Math.floor(buf.length * 0.7);
        for (let b = 0; b < BANDS; b++) {
          const from = Math.min(span - 1, Math.floor(Math.pow(span, b / BANDS)));
          const to = Math.max(from + 1, Math.floor(Math.pow(span, (b + 1) / BANDS)));
          let sum = 0;
          for (let i = from; i < to; i++) sum += buf[i]!;
          const gain = 1.2 + 1.6 * (b / BANDS);
          levels.current[b] = Math.min(1, Math.pow(sum / (to - from) / 255, 0.8) * gain);
        }
        return { energy: 0.5, drift: 30, levels: levels.current };
      }
      return { energy: statusRef.current === "starting" ? 0.35 : 0.14, drift: 10 };
    });
  }, []);

  React.useEffect(() => {
    if (status !== "listening") return;
    const started = Date.now();
    setElapsed(0);
    const id = window.setInterval(() => setElapsed(Math.floor((Date.now() - started) / 1000)), 1000);
    return () => window.clearInterval(id);
  }, [status]);

  React.useEffect(() => () => session.current?.stop(), []);

  const stop = (next: DictationStatus = "idle") => {
    session.current?.stop();
    session.current = null;
    analyser.current = null;
    setInterim("");
    setStatus(next);
    callbacks.current.onListeningChange?.(false);
  };

  const start = async () => {
    const Ctor = recognitionCtor();
    if (!Ctor || !navigator.mediaDevices?.getUserMedia) {
      setStatus("unsupported");
      return;
    }
    setStatus("starting");
    setFinalText("");
    setInterim("");
    let wanted = true;
    const token: { stop: () => void } = {
      stop: () => {
        wanted = false;
      },
    };
    session.current = token;

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (err) {
      if (session.current !== token) return;
      session.current = null;
      const name = (err as { name?: string })?.name;
      setStatus(name === "NotAllowedError" || name === "SecurityError" ? "denied" : "error");
      return;
    }
    if (session.current !== token || !wanted) {
      stream.getTracks().forEach((t) => t.stop());
      return;
    }

    let audio: AudioContext | null = null;
    try {
      audio = new AudioContext();
      const node = audio.createAnalyser();
      node.fftSize = 256;
      node.smoothingTimeConstant = 0.72;
      audio.createMediaStreamSource(stream).connect(node);
      analyser.current = node;
      bins.current = new Uint8Array(node.frequencyBinCount);
    } catch {
      analyser.current = null; // no levels: the glow keeps its gentle wave, dictation still works
    }

    const rec = new Ctor();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = lang || document.documentElement.lang || navigator.language || "en-US";
    rec.onresult = (event) => {
      let pending = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i]!;
        const text = result[0].transcript;
        if (result.isFinal) {
          const phrase = text.trim();
          if (phrase) {
            setFinalText((f) => (f ? `${f} ${phrase}` : phrase));
            callbacks.current.onTranscript?.(phrase);
          }
        } else pending += text;
      }
      setInterim(pending.trim());
    };
    rec.onerror = (event) => {
      if (event.error === "not-allowed" || event.error === "service-not-allowed") stop("denied");
      else if (event.error === "network") stop("offline");
      else if (event.error !== "no-speech" && event.error !== "aborted") stop("error");
    };
    // Browsers end a session after a pause; keep listening until the button is pressed.
    rec.onend = () => {
      if (!wanted) return;
      try {
        rec.start();
      } catch {
        stop("error");
      }
    };

    token.stop = () => {
      wanted = false;
      rec.onend = null;
      try {
        rec.stop();
      } catch {
        // already stopped
      }
      stream.getTracks().forEach((t) => t.stop());
      void audio?.close();
    };

    try {
      rec.start();
    } catch {
      stop("error");
      return;
    }
    setStatus("listening");
    callbacks.current.onListeningChange?.(true);
  };

  const listening = status === "listening" || status === "starting";
  const unavailable = status === "unsupported";
  const message = MESSAGES[status];
  const problem = status === "unsupported" || status === "denied" || status === "offline" || status === "error";
  const empty = !finalText && !interim;

  return (
    <section className={cn(styles.root, className)} style={style} aria-label={label} data-listening={listening || undefined}>
      <canvas ref={glow} className={styles.glow} aria-hidden="true" />
      <canvas ref={pixels} className={styles.pixels} aria-hidden="true" />
      <div className={styles.transcript} data-empty={empty || undefined}>
        {empty ? (
          <span className={styles.placeholder}>{placeholder}</span>
        ) : (
          <>
            <span aria-live="polite">{finalText}</span>
            {interim && (
              <span className={styles.interim} aria-hidden="true">
                {finalText ? " " : ""}
                {interim}
              </span>
            )}
          </>
        )}
      </div>
      <div className={styles.bar}>
        <button
          type="button"
          className={styles.mic}
          aria-pressed={listening}
          aria-label={listening ? stopLabel : startLabel}
          disabled={unavailable}
          onClick={() => (listening ? stop() : void start())}
        >
          {listening ? <Square aria-hidden="true" size={12} fill="currentColor" strokeWidth={0} /> : <Mic aria-hidden="true" size={16} strokeWidth={2.2} />}
        </button>
        <span className={styles.state} role={problem ? "alert" : "status"}>
          {message}
        </span>
        {status === "listening" && (
          <span className={styles.time} aria-hidden="true">
            {clock(elapsed)}
          </span>
        )}
      </div>
    </section>
  );
}
