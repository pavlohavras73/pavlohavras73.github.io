"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { lobby, type Channel, type ChannelMode } from "@/content";
import { prefersReducedMotion } from "@/lib/motion/useReducedMotion";
import { isWeak } from "@/lib/three/support";
import s from "./lobby.module.css";

type Filter = "all" | ChannelMode;
const never = () => () => {};

function useStills(): boolean {
  return useSyncExternalStore(
    never,
    () => {
      const net = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
      return prefersReducedMotion() || isWeak() || !!net?.saveData;
    },
    () => true,
  );
}

function ChannelTile({
  channel,
  index,
  stills,
  open,
  wide4,
  wide6,
  onToggle,
}: {
  channel: Channel;
  index: number;
  stills: boolean;
  open: boolean;
  wide4: boolean;
  wide6: boolean;
  onToggle: (id: string) => void;
}) {
  const tileRef = useRef<HTMLLIElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const wasVisibleRef = useRef(false);
  const [near, setNear] = useState(false);
  const [tuneTick, setTuneTick] = useState(0);
  const [imgFailed, setImgFailed] = useState(false);

  // Preload video when approaching viewport.
  useEffect(() => {
    if (!channel.video || stills || near) return;
    const el = tileRef.current;
    if (!el) return;

    const loadObs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          loadObs.disconnect();
        }
      },
      { rootMargin: "320px 0px" },
    );

    loadObs.observe(el);
    return () => loadObs.disconnect();
  }, [channel.video, stills, near]);

  // Play/pause video and flash the same short static noise whenever a video tile enters view.
  useEffect(() => {
    if (!channel.video) return;
    const el = tileRef.current;
    if (!el) return;

    const playObs = new IntersectionObserver(
      ([entry]) => {
        const visible = entry.isIntersecting;
        const entered = visible && !wasVisibleRef.current;
        wasVisibleRef.current = visible;

        if (entered && !prefersReducedMotion()) {
          setTuneTick((n) => n + 1);
        }

        const v = videoRef.current;
        if (!v || stills) return;
        if (visible) {
          v.play().catch(() => {});
        } else {
          v.pause();
        }
      },
      { threshold: 0.35 },
    );

    playObs.observe(el);
    return () => {
      wasVisibleRef.current = false;
      playObs.disconnect();
    };
  }, [channel.video, stills]);

  // If the tile was already in view when the video element mounted, start playback immediately.
  useEffect(() => {
    if (!channel.video || stills || !near) return;
    if (wasVisibleRef.current) {
      videoRef.current?.play().catch(() => {});
    }
  }, [channel.video, stills, near]);

  const coverSrc = channel.video
    ? `/video/lobby/${channel.id}.webp`
    : `/img/lobby/covers/${channel.id}.webp`;
  const videoSrc = channel.videoStart
    ? `/video/lobby/${channel.id}.mp4#t=${channel.videoStart}`
    : `/video/lobby/${channel.id}.mp4`;
  const shiftDir = index % 2 === 0 ? "up" : "down";

  const handleClose = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.blur();
    onToggle(channel.id);
  };

  return (
    <li
      ref={tileRef}
      className={`${s.tile} ${channel.video ? s.tileBig : ""}`}
      data-open={open ? "1" : ""}
      data-wide4={wide4 ? "1" : ""}
      data-wide6={wide6 ? "1" : ""}
      data-shift={shiftDir}
      data-mode={channel.mode}
    >
      {/* Front: cover art (or live muted video for the 4 big tiles) with a solid dark foot. */}
      <div className={s.tileFront}>
        <div className={s.tileFallback} aria-hidden="true">
          <span className={s.tileFallbackName}>{channel.name}</span>
          <span className={s.tileFallbackMode}>{channel.mode}</span>
        </div>

        {!imgFailed ? (
          // eslint-disable-next-line @next/next/no-img-element -- static export cover art
          <img
            src={coverSrc}
            alt={`${channel.name} cover`}
            width={channel.video ? 960 : 512}
            height={channel.video ? 960 : 512}
            loading="lazy"
            decoding="async"
            className={s.tileImg}
            onError={() => setImgFailed(true)}
          />
        ) : null}

        {channel.video && near && !stills ? (
          <video
            ref={videoRef}
            src={videoSrc}
            poster={channel.videoStart ? undefined : coverSrc}
            muted
            loop
            playsInline
            preload="metadata"
            aria-hidden="true"
            className={s.tileVideo}
            onLoadedMetadata={(e) => {
              if (channel.videoStart && e.currentTarget.currentTime < channel.videoStart - 0.1) {
                e.currentTarget.currentTime = channel.videoStart;
              }
            }}
          />
        ) : null}

        {channel.video && tuneTick > 0 ? (
          <span key={tuneTick} className={s.tileTuneNoise} aria-hidden="true" />
        ) : null}

        <button
          type="button"
          className={s.tileTrigger}
          aria-expanded={open}
          aria-label={`${channel.name} — ${channel.mode}. Switch channel info.`}
          onClick={() => onToggle(channel.id)}
        >
          <span className={s.tileFoot}>
            <span className={s.tileModeWord}>{channel.mode}</span>
            <span className={s.tileMiniTitle}>{channel.name}</span>
          </span>
        </button>
      </div>

      {/* Channel readout: one frame of static noise, hard cut (no fade, no 3D flip). */}
      <div className={s.tileBack}>
        <div className={s.tileBackTop}>
          <span className={s.tileModeTag}>{channel.mode}</span>
          <button
            type="button"
            className={s.tileClose}
            onClick={handleClose}
            aria-label={`Close ${channel.name} channel`}
          >
            ×
          </button>
        </div>
        <h3 className={s.tileName}>{channel.name}</h3>
        <p className={s.tileLine}>{channel.line}</p>
        <a
          href={lobby.liveUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={s.tilePlay}
        >
          Play <span aria-hidden="true">↗</span>
        </a>
      </div>
    </li>
  );
}

/**
 * Channel Wall: dense edge-to-edge grid of covers, in motion with scroll.
 * Trailing tiles widen cleanly at 4-col and 6-col widths so the last row never has holes.
 * Switching a tile cuts hard with one frame of static noise.
 */
export function ChannelWall() {
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLUListElement>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const stills = useStills();

  const items =
    filter === "all"
      ? lobby.wall.channels
      : lobby.wall.channels.filter((c) => c.mode === filter);

  // Fill the last row at 4-col (tablet) and 6-col (desktop) with zero holes.
  const totalCells = items.reduce((acc, c) => acc + (c.video ? 4 : 1), 0);
  const rem4 = totalCells % 4;
  const wide4Count = rem4 === 0 ? 0 : 4 - rem4;
  const rem6 = totalCells % 6;
  const wide6Count = rem6 === 0 ? 0 : 6 - rem6;

  // Subtle alternating scroll drift while the wall is in view (desktop + motion allowed).
  useEffect(() => {
    const section = sectionRef.current;
    const grid = gridRef.current;
    if (!section || !grid || prefersReducedMotion()) return;

    let visible = false;
    let raf = 0;

    const update = () => {
      raf = 0;
      if (!visible || window.innerWidth < 768) {
        grid.style.setProperty("--wall-shift", "0px");
        return;
      }
      const r = section.getBoundingClientRect();
      const total = r.height + window.innerHeight;
      const p = Math.min(1, Math.max(0, (window.innerHeight - r.top) / total));
      const px = (p - 0.5) * 20;
      grid.style.setProperty("--wall-shift", `${px.toFixed(1)}px`);
    };

    const kick = () => {
      if (visible && !raf) raf = requestAnimationFrame(update);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) kick();
      },
      { rootMargin: "120px 0px" },
    );

    io.observe(section);
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
    };
  }, [filter]);

  const toggleTile = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section ref={sectionRef} className={s.wallSection} aria-labelledby="wall-h">
      <div className={s.wallHead}>
        <div>
          <h2 id="wall-h" className={s.sectionTitle}>
            {lobby.wall.title}
          </h2>
          <p className={s.sectionLead}>{lobby.wall.lead}</p>
        </div>

        <div className={s.filterBar} role="group" aria-label="Filter games by mode">
          {lobby.wall.filters.map((f) => {
            const active = filter === f.id;
            const count =
              f.id === "all"
                ? lobby.wall.channels.length
                : lobby.wall.channels.filter((c) => c.mode === f.id).length;
            return (
              <button
                key={f.id}
                type="button"
                className={s.filterBtn}
                aria-pressed={active}
                onClick={() => {
                  setFilter(f.id);
                  setOpenId(null);
                }}
              >
                <span>{f.label}</span>
                <span className={s.filterCount}>{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className={s.wallViewport}>
        <ul ref={gridRef} className={s.wallGrid}>
          {items.map((channel, index) => {
            const fromEnd = items.length - index;
            const wide4 = !channel.video && wide4Count > 0 && fromEnd <= wide4Count;
            const wide6 = !channel.video && wide6Count > 0 && fromEnd <= wide6Count;
            return (
              <ChannelTile
                key={channel.id}
                channel={channel}
                index={index}
                stills={stills}
                open={openId === channel.id}
                wide4={wide4}
                wide6={wide6}
                onToggle={toggleTile}
              />
            );
          })}
        </ul>
      </div>
    </section>
  );
}
