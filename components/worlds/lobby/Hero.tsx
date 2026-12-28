"use client";
import { ViewTransition, useCallback, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { lobby, worlds } from "@/content";
import { portalName } from "@/lib/portal";
import { useLenis } from "@/lib/motion/LenisProvider";
import { prefersReducedMotion } from "@/lib/motion/useReducedMotion";
import { isWeak } from "@/lib/three/support";
import s from "./lobby.module.css";

const names = portalName("lobby");
const never = () => () => {};

/** True on reduced motion, save-data, or weak hardware: keep attract mode as a still poster. */
function useStillAttract(): boolean {
  return useSyncExternalStore(
    never,
    () => {
      const net = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
      return prefersReducedMotion() || isWeak() || !!net?.saveData;
    },
    () => true,
  );
}

const IGNORED_KEYS = new Set([
  "Tab",
  "Escape",
  "Shift",
  "Control",
  "Alt",
  "Meta",
  "CapsLock",
  "ArrowUp",
  "ArrowDown",
  "PageUp",
  "PageDown",
  "Home",
  "End",
]);

function ShutterCurtain({ maskId }: { maskId: string }) {
  const [line1, line2] = lobby.hero.wordmarkLines;
  return (
    <div className={s.shutterInner} aria-hidden="true">
      <div className={s.shutterBand} />
      {/* Desktop / tablet: single edge-to-edge LOBBY.GG cut-out */}
      <svg
        className={`${s.shutterWordSvg} ${s.shutterWordDesktop}`}
        viewBox="0 0 1000 250"
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
      >
        <defs>
          <mask id={`${maskId}-d`} maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="250">
            <rect width="1000" height="250" fill="white" />
            <text
              x="500"
              y="218"
              textAnchor="middle"
              textLength="988"
              lengthAdjust="spacingAndGlyphs"
              className={s.shutterWordText}
              fill="black"
            >
              {lobby.hero.wordmark}
            </text>
          </mask>
        </defs>
        <rect width="1000" height="250" className={s.shutterVeil} mask={`url(#${maskId}-d)`} />
        <text
          x="500"
          y="218"
          textAnchor="middle"
          textLength="988"
          lengthAdjust="spacingAndGlyphs"
          className={`${s.shutterWordText} ${s.shutterWordRim}`}
        >
          {lobby.hero.wordmark}
        </text>
      </svg>

      {/* Phone: two stacked lines (LOBBY / .GG) filling the full width, cut-out as before */}
      <svg
        className={`${s.shutterWordSvg} ${s.shutterWordMobile}`}
        viewBox="0 0 1000 660"
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
      >
        <defs>
          <mask id={`${maskId}-m`} maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="660">
            <rect width="1000" height="660" fill="white" />
            <text
              x="500"
              y="308"
              textAnchor="middle"
              textLength="968"
              lengthAdjust="spacingAndGlyphs"
              className={s.shutterWordTextMobile}
              fill="black"
            >
              {line1}
            </text>
            <text
              x="500"
              y="622"
              textAnchor="middle"
              className={s.shutterWordTextMobile}
              fill="black"
            >
              {line2}
            </text>
          </mask>
        </defs>
        <rect width="1000" height="660" className={s.shutterVeil} mask={`url(#${maskId}-m)`} />
        <text
          x="500"
          y="308"
          textAnchor="middle"
          textLength="968"
          lengthAdjust="spacingAndGlyphs"
          className={`${s.shutterWordTextMobile} ${s.shutterWordRimMobile}`}
        >
          {line1}
        </text>
        <text
          x="500"
          y="622"
          textAnchor="middle"
          className={`${s.shutterWordTextMobile} ${s.shutterWordRimMobile}`}
        >
          {line2}
        </text>
      </svg>
      <div className={s.shutterBand} />
    </div>
  );
}

/**
 * Opening — ATTRACT MODE.
 * Swarm runs live in a same-origin iframe and plays itself until the visitor grabs the stick.
 * The LOBBY.GG wordmark is a real SVG mask cut-out: the live game shines sharp through the
 * edge-to-edge letters and is dimmed around them. On takeover the shutter splits apart,
 * the site top bar hides, and the Leave control sits bottom-centre clear of game controls.
 */
export function Hero() {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const sectionRef = useRef<HTMLElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const promptRef = useRef<HTMLButtonElement>(null);
  const playingRef = useRef(false);

  const [inView, setInView] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const stillAttract = useStillAttract();
  const lenis = useLenis();

  const sendToGame = useCallback((type: "takeover" | "attract") => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    try {
      win.postMessage({ type }, window.location.origin);
    } catch {
      // Ignore if iframe is not yet same-origin ready.
    }
  }, []);

  const enterTakeover = useCallback(() => {
    if (playingRef.current) return;
    playingRef.current = true;
    setPlaying(true);
    lenis?.stop();
    if (loaded) {
      sendToGame("takeover");
      iframeRef.current?.focus();
    }
  }, [lenis, loaded, sendToGame]);

  const leaveTakeover = useCallback(() => {
    if (!playingRef.current) return;
    playingRef.current = false;
    setPlaying(false);
    sendToGame("attract");
    iframeRef.current?.blur();
    lenis?.start();
    requestAnimationFrame(() => promptRef.current?.focus());
  }, [lenis, sendToGame]);

  // Hide the shared site top bar while playing; always restore on leave/unmount.
  useEffect(() => {
    if (playing) {
      document.documentElement.dataset.lobbyPlaying = "1";
    } else {
      delete document.documentElement.dataset.lobbyPlaying;
    }
    return () => {
      delete document.documentElement.dataset.lobbyPlaying;
    };
  }, [playing]);

  // Pause/unmount attract iframe when scrolled off screen.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (!entry.isIntersecting && !playingRef.current) {
          setLoaded(false);
        }
      },
      { threshold: 0.05 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Ensure Lenis is resumed if component unmounts while playing.
  useEffect(() => {
    return () => {
      if (playingRef.current) {
        playingRef.current = false;
        lenis?.start();
      }
    };
  }, [lenis]);

  // Any key to take over (while at top and not typing/navigating top bar); Esc to leave.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (playingRef.current) {
        if (e.key === "Escape") {
          e.preventDefault();
          leaveTakeover();
        }
        return;
      }
      if (!inView || window.scrollY > 120) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (IGNORED_KEYS.has(e.key) || /^F\d+$/.test(e.key)) return;

      const active = document.activeElement as HTMLElement | null;
      if (active?.closest("header, nav, footer, input, textarea, select")) return;

      e.preventDefault();
      enterTakeover();
    };

    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return;
      if (playingRef.current && (e.data?.type === "attract" || e.data?.type === "leave")) {
        leaveTakeover();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("message", onMessage);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("message", onMessage);
    };
  }, [inView, enterTakeover, leaveTakeover]);

  const mountIframe = playing || (!stillAttract && inView);

  const handleIframeLoad = () => {
    setLoaded(true);
    if (playingRef.current) {
      sendToGame("takeover");
      iframeRef.current?.focus();
    }
  };

  return (
    <section
      ref={sectionRef}
      className={s.hero}
      data-playing={playing ? "1" : ""}
      aria-labelledby="lobby-h"
    >
      <ViewTransition name={names.frame} share="morph" default="none">
        <div className={s.heroStage}>
          {/* Poster always sits beneath for instant first paint, reduced motion, and weak GPUs. */}
          {/* eslint-disable-next-line @next/next/no-img-element -- static export LCP poster */}
          <img
            src={lobby.hero.posterSrc}
            alt="Swarm arcade arena running live in Lobby.gg"
            width={1920}
            height={1080}
            fetchPriority="high"
            decoding="async"
            className={s.heroPoster}
          />

          {mountIframe ? (
            <iframe
              ref={iframeRef}
              src={lobby.hero.iframeSrc}
              title="Swarm playable arcade preview"
              className={s.heroIframe}
              data-loaded={loaded ? "1" : ""}
              tabIndex={playing ? 0 : -1}
              onLoad={handleIframeLoad}
            />
          ) : null}

          {/* Two-blade shutter with real SVG mask cut-out: sharp game through letters, dimmed outside. */}
          <div className={s.shutterTop} aria-hidden="true">
            <ShutterCurtain maskId={`${uid}-top`} />
          </div>
          <div className={s.shutterBottom} aria-hidden="true">
            <ShutterCurtain maskId={`${uid}-bot`} />
          </div>

          {/* Transparent click-catcher before takeover: wheel & touch scroll pass straight through. */}
          {!playing ? (
            <div
              className={s.heroCatcher}
              onClick={enterTakeover}
              aria-hidden="true"
            />
          ) : null}

          {/* Accessible heading + bottom line & prompt. Tears away on takeover. */}
          <div className={s.heroHud} aria-hidden={playing}>
            <ViewTransition name={names.title} share="morph" default="none">
              <h1 id="lobby-h" className={s.srOnly}>
                {worlds.lobby.title}
              </h1>
            </ViewTransition>

            <div className={s.heroBottom}>
              <p className={s.heroLine}>{lobby.hero.line}</p>
              <button
                ref={promptRef}
                type="button"
                className={s.heroPrompt}
                onClick={enterTakeover}
                tabIndex={playing ? -1 : 0}
              >
                <span className={s.promptDot} aria-hidden="true" />
                <span className={s.promptDesktop}>{lobby.hero.promptDesktop}</span>
                <span className={s.promptTouch}>{lobby.hero.promptTouch}</span>
              </button>
            </div>
          </div>

          {/* Visible Leave control during live takeover, anchored bottom centre clear of game HUD. */}
          {playing ? (
            <div className={s.leaveBar}>
              <button type="button" className={s.leaveBtn} onClick={leaveTakeover}>
                <span>{lobby.hero.leave}</span>
                <kbd className={s.leaveKey}>{lobby.hero.leaveKey}</kbd>
              </button>
            </div>
          ) : null}
        </div>
      </ViewTransition>
    </section>
  );
}
