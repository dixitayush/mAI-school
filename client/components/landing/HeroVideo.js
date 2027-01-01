"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { Captions, CaptionsOff, Maximize, Minimize, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { loadYouTubeApi, youTubeEmbedUrl } from "@/lib/youtubePlayer";

const VIDEO_ID = "WhJE6-DVdbc";
const WATCH_URL = `https://youtu.be/${VIDEO_ID}`;

const PLAY_CHAPTER_EVENT = "landing:play-chapter";
const FALLBACK_DURATION = 196.1;

const chapters = [
  { id: "problem", start: 0, label: "The problem", text: "Registers, receipts, notices and timetables, all kept in different places." },
  { id: "platform", start: 10, label: "One platform", text: "Many schools on one product, each with its own sign-in address and isolated data." },
  { id: "onboard", start: 31, label: "Onboarding", text: "Name your school, claim its address, see the price, and go live." },
  { id: "admin", start: 50.5, label: "Admins", text: "Fees, announcements, staff, classes and student records from one desk." },
  { id: "student", start: 94.7, label: "Students", text: "Attendance, marks, fees and timetable, with an AI tutor and study planner." },
  { id: "teacher", start: 118.6, label: "Teachers", text: "Quick attendance, assignments and online classes, plus AI-drafted teaching material." },
  { id: "principal", start: 147.6, label: "Principals", text: "Performance, fees and alerts for the whole school on one screen." },
  { id: "control", start: 163.6, label: "Control", text: "Set AI limits, watch usage, and choose which features are switched on." },
  { id: "pricing", start: 185, label: "Pricing", text: "₹30 per student, per month on the self-serve plan." },
];

export function playHeroChapter(id) {
  window.dispatchEvent(new CustomEvent(PLAY_CHAPTER_EVENT, { detail: id }));
}

function formatTime(seconds) {
  const s = Math.floor(seconds);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

const iconButton =
  "flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white transition hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-mint";

export default function HeroVideo() {
  const reduceMotion = useReducedMotion();
  const regionRef = useRef(null);
  const iframeRef = useRef(null);
  const playerRef = useRef(null);
  const queuedRef = useRef(null);
  const watchingRef = useRef(false);
  const captionsRef = useRef(false);
  const stageRef = useRef(null);
  const railRef = useRef(null);
  const autoPausedRef = useRef(false);

  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [muted, setMuted] = useState(true);
  const [watching, setWatching] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(FALLBACK_DURATION);
  const [embedUrl, setEmbedUrl] = useState(null);
  const [failed, setFailed] = useState(false);
  const [needsTap, setNeedsTap] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [captions, setCaptions] = useState(false);

  const activeIndex = chapters.findLastIndex((c) => time >= c.start - 0.05);
  const active = chapters[Math.max(0, activeIndex)];

  // Tilt: leans back at the top of the page, settles flat on scroll, follows the pointer.
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const flat = useMotionValue(0);
  const { scrollY } = useScroll();
  const lean = useTransform(scrollY, [0, 320], [12, 0]);
  const spring = { stiffness: 110, damping: 20, mass: 0.7 };
  const rotateX = useSpring(
    useTransform([lean, py, flat], ([l, y, f]) => (l - y * 9) * (1 - f)),
    spring
  );
  const rotateY = useSpring(
    useTransform([px, flat], ([x, f]) => x * 13 * (1 - f)),
    spring
  );

  useEffect(() => {
    flat.set(watching || fullscreen || reduceMotion ? 1 : 0);
  }, [flat, watching, fullscreen, reduceMotion]);

  const onPointerMove = (e) => {
    if (e.pointerType !== "mouse") return;
    const rect = stageRef.current.getBoundingClientRect();
    px.set((e.clientX - rect.left) / rect.width - 0.5);
    py.set((e.clientY - rect.top) / rect.height - 0.5);
  };
  const onPointerLeave = () => {
    px.set(0);
    py.set(0);
  };

  const setWatchMode = useCallback((on) => {
    watchingRef.current = on;
    setWatching(on);
  }, []);

  /** Runs `action(player)` now, or once the embed has loaded. */
  const withPlayer = useCallback((action) => {
    if (playerRef.current) {
      action(playerRef.current);
      return;
    }
    queuedRef.current = action;
    setFailed(false);
    setEmbedUrl((url) => url ?? youTubeEmbedUrl(VIDEO_ID));
  }, []);

  const playWithSound = useCallback(
    (from) => {
      autoPausedRef.current = false;
      setTime(from);
      withPlayer((player) => {
        setWatchMode(true);
        player.unMute();
        player.setVolume(100);
        setMuted(false);
        player.seekTo(from, true);
        player.playVideo();
      });
    },
    [setWatchMode, withPlayer]
  );

  const togglePlay = () => {
    autoPausedRef.current = false;
    withPlayer((player) => (playing ? player.pauseVideo() : player.playVideo()));
  };

  const seek = (seconds) => {
    setTime(seconds);
    withPlayer((player) => player.seekTo(seconds, true));
  };

  const toggleMute = () => {
    withPlayer((player) => {
      if (player.isMuted()) {
        player.unMute();
        setMuted(false);
        setWatchMode(true);
      } else {
        player.mute();
        setMuted(true);
      }
    });
  };

  const toggleCaptions = () => {
    const on = !captions;
    captionsRef.current = on;
    setCaptions(on);
    withPlayer((player) => (on ? player.loadModule("captions") : player.unloadModule("captions")));
  };

  const toggleFullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (regionRef.current.requestFullscreen) regionRef.current.requestFullscreen();
    else window.open(WATCH_URL, "_blank", "noopener");
  };

  // Loads the embed when the stage is first seen, then plays silently only while on screen.
  useEffect(() => {
    const motionOff = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ambient = !navigator.connection?.saveData && !motionOff;
    autoPausedRef.current = ambient;

    const observer = new IntersectionObserver(
      ([entry]) => {
        const player = playerRef.current;
        if (entry.isIntersecting) {
          if (ambient) setEmbedUrl((url) => url ?? youTubeEmbedUrl(VIDEO_ID));
          if (player && autoPausedRef.current) {
            autoPausedRef.current = false;
            player.playVideo();
          }
        } else if (player && !document.fullscreenElement) {
          const state = player.getPlayerState();
          if (state === window.YT.PlayerState.PLAYING || state === window.YT.PlayerState.BUFFERING) {
            player.pauseVideo();
            autoPausedRef.current = true;
          }
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(stageRef.current);

    const onFullscreen = () => setFullscreen(document.fullscreenElement === regionRef.current);
    document.addEventListener("fullscreenchange", onFullscreen);
    return () => {
      observer.disconnect();
      document.removeEventListener("fullscreenchange", onFullscreen);
    };
  }, []);

  useEffect(() => {
    if (!embedUrl) return undefined;
    let cancelled = false;
    let player = null;

    const fail = () => {
      if (cancelled) return;
      playerRef.current = null;
      queuedRef.current = null;
      setWatchMode(false);
      setStarted(false);
      setPlaying(false);
      setEmbedUrl(null);
      setFailed(true);
    };

    // YouTube switches auto-captions on by itself, covering the ad's own on-screen text.
    const hideCaptions = () => {
      if (!captionsRef.current) player.unloadModule?.("captions");
    };

    loadYouTubeApi()
      .then((YT) => {
        if (cancelled) return;
        player = new YT.Player(iframeRef.current, {
          events: {
            onReady: () => {
              if (cancelled) return;
              playerRef.current = player;
              setDuration(player.getDuration() || FALLBACK_DURATION);
              player.mute();
              const queued = queuedRef.current;
              queuedRef.current = null;
              if (queued) {
                queued(player);
              } else if (autoPausedRef.current) {
                const rect = stageRef.current.getBoundingClientRect();
                if (rect.bottom > 0 && rect.top < window.innerHeight) {
                  autoPausedRef.current = false;
                  player.playVideo();
                }
              }
            },
            onStateChange: ({ data }) => {
              if (cancelled) return;
              if (data === YT.PlayerState.PLAYING) {
                hideCaptions();
                setStarted(true);
                setNeedsTap(false);
                setPlaying(true);
              } else if (data === YT.PlayerState.PAUSED) {
                setPlaying(false);
              } else if (data === YT.PlayerState.ENDED) {
                player.seekTo(0, true);
                setTime(0);
                if (watchingRef.current) {
                  player.pauseVideo();
                  setPlaying(false);
                  setStarted(false);
                  setWatchMode(false);
                } else {
                  player.playVideo();
                }
              }
            },
            onApiChange: hideCaptions,
            // Some phones only start sound from a tap inside the embed, so let that tap through.
            onAutoplayBlocked: () => !cancelled && setNeedsTap(true),
            onError: fail,
          },
        });
      })
      .catch(fail);

    return () => {
      cancelled = true;
      playerRef.current = null;
    };
  }, [embedUrl, setWatchMode]);

  useEffect(() => {
    if (!playing) return undefined;
    const id = window.setInterval(() => {
      const t = playerRef.current?.getCurrentTime?.();
      if (typeof t === "number") setTime(t);
    }, 250);
    return () => window.clearInterval(id);
  }, [playing]);

  useEffect(() => {
    const onPlayChapter = (e) => {
      const chapter = chapters.find((c) => c.id === e.detail);
      if (!chapter) return;
      stageRef.current.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
      playWithSound(chapter.start);
    };
    window.addEventListener(PLAY_CHAPTER_EVENT, onPlayChapter);
    return () => window.removeEventListener(PLAY_CHAPTER_EVENT, onPlayChapter);
  }, [playWithSound, reduceMotion]);

  // Scroll only the rail itself: scrollIntoView would also move the page.
  useEffect(() => {
    const rail = railRef.current;
    const chip = rail.children[Math.max(0, activeIndex)];
    rail.scrollTo({ left: chip.offsetLeft - (rail.clientWidth - chip.clientWidth) / 2, behavior: "smooth" });
  }, [activeIndex]);

  return (
    <div
      ref={regionRef}
      role="region"
      aria-label="mAI-school product tour video"
      className="landing-player"
    >
      <div className="landing-player-inner mx-auto w-full">
      <div
        ref={stageRef}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        className="relative scroll-mt-24"
        style={{ perspective: 1500 }}
      >
        <motion.div className="relative" style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}>
          <div
            aria-hidden
            className="absolute inset-x-[4%] inset-y-[3%] rounded-[2rem] bg-[#4fae6d]/40 blur-3xl"
            style={{ transform: "translateZ(-90px)" }}
          />
          {[-44, -30, -16].map((z) => (
            <div
              key={z}
              aria-hidden
              className="absolute inset-0 rounded-2xl border border-mint/15 bg-[#0c1a12] sm:rounded-3xl"
              style={{ transform: `translateZ(${z}px)` }}
            />
          ))}

          <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-ink sm:rounded-3xl">
            <div
              className="relative aspect-video bg-cover bg-center"
              style={{ backgroundImage: "url(/mAI-school_ad_poster.jpg)" }}
            >
              {embedUrl && (
                <iframe
                  ref={iframeRef}
                  src={embedUrl}
                  title="mAI-school product tour"
                  allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
                  referrerPolicy="strict-origin-when-cross-origin"
                  tabIndex={-1}
                  className={`absolute inset-0 h-full w-full border-0 transition-opacity duration-500 ${
                    started || needsTap ? "opacity-100" : "opacity-0"
                  }`}
                />
              )}
              {!needsTap && (
                <button
                  type="button"
                  tabIndex={-1}
                  aria-label={watching && playing ? "Pause video" : "Play video"}
                  onClick={() => (watching ? togglePlay() : playWithSound(0))}
                  className="absolute inset-0 cursor-pointer"
                />
              )}
              {failed && (
                <p
                  role="status"
                  className="pointer-events-none absolute inset-x-0 top-0 bg-ink/90 px-5 py-3 text-sm text-white sm:text-base"
                >
                  The video couldn&apos;t load. YouTube may be blocked on this network.{" "}
                  <a href={WATCH_URL} target="_blank" rel="noopener noreferrer" className="pointer-events-auto font-semibold text-mint underline underline-offset-4">
                    Open it on YouTube
                  </a>
                </p>
              )}
            </div>
          </div>

          {!watching && !needsTap && (
            <button
              type="button"
              onClick={() => playWithSound(0)}
              className="absolute bottom-3 right-3 inline-flex h-11 items-center gap-2.5 rounded-full bg-mint pl-4 pr-5 text-sm font-semibold text-ink shadow-xl shadow-black/40 transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:bottom-6 sm:right-6 sm:h-14 sm:pl-5 sm:pr-7 sm:text-base"
              style={{ transform: "translateZ(56px)" }}
            >
              <Play className="h-4 w-4 sm:h-5 sm:w-5" fill="currentColor" aria-hidden />
              Play with sound
            </button>
          )}
        </motion.div>
      </div>

      <div className="mt-6 flex items-center gap-1 sm:mt-8 sm:gap-2">
        <button type="button" onClick={togglePlay} aria-label={playing ? "Pause" : "Play"} className={iconButton}>
          {playing ? <Pause className="h-5 w-5" fill="currentColor" /> : <Play className="h-5 w-5" fill="currentColor" />}
        </button>
        <div className="relative flex h-11 flex-1 items-center">
          <input
            type="range"
            min={0}
            max={duration}
            step={0.1}
            value={Math.min(time, duration)}
            onChange={(e) => seek(Number(e.target.value))}
            aria-label="Seek"
            aria-valuetext={`${formatTime(time)} of ${formatTime(duration)}, ${active.label}`}
            className="landing-scrubber w-full"
            style={{ "--played": `${(time / duration) * 100}%` }}
          />
          {chapters.slice(1).filter((c) => Math.abs(c.start - time) > 2.5).map((c) => (
            <span
              key={c.id}
              aria-hidden
              className="pointer-events-none absolute top-1/2 h-1.5 w-[3px] -translate-y-1/2 bg-ink"
              style={{ left: `${(c.start / duration) * 100}%` }}
            />
          ))}
        </div>
        <span className="hidden shrink-0 px-2 text-sm tabular-nums text-white/70 sm:block">
          {formatTime(time)} / {formatTime(duration)}
        </span>
        <button type="button" onClick={toggleMute} aria-label={muted ? "Unmute" : "Mute"} className={iconButton}>
          {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
        </button>
        <button type="button" onClick={toggleCaptions} aria-label="Captions" aria-pressed={captions} className={iconButton}>
          {captions ? <Captions className="h-5 w-5" /> : <CaptionsOff className="h-5 w-5" />}
        </button>
        <button type="button" onClick={toggleFullscreen} aria-label={fullscreen ? "Exit full screen" : "Full screen"} className={iconButton}>
          {fullscreen ? <Minimize className="h-5 w-5" /> : <Maximize className="h-5 w-5" />}
        </button>
      </div>

      <div
        ref={railRef}
        role="group"
        aria-label="Video chapters"
        className="landing-rail relative mt-2 flex gap-1 overflow-x-auto p-1 lg:justify-between"
      >
        {chapters.map((c) => {
          const isActive = c.id === active.id;
          return (
            <button
              key={c.id}
              type="button"
              aria-current={isActive ? "true" : undefined}
              onClick={() => {
                autoPausedRef.current = false;
                setTime(c.start);
                withPlayer((player) => {
                  player.seekTo(c.start, true);
                  player.playVideo();
                });
              }}
              className={`relative h-11 shrink-0 whitespace-nowrap rounded-full px-4 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-mint ${
                isActive ? "text-ink" : "text-white/70 hover:text-white"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="hero-chapter"
                  transition={{ type: "spring", stiffness: 380, damping: 34 }}
                  className="absolute inset-0 rounded-full bg-mint"
                />
              )}
              <span className="relative">{c.label}</span>
            </button>
          );
        })}
      </div>

      <motion.p
        key={active.id}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="mt-4 min-h-[3.5rem] max-w-2xl px-1 text-base leading-relaxed text-white/80 sm:min-h-[1.75rem] sm:text-lg"
      >
        {active.text}
      </motion.p>
      </div>
    </div>
  );
}
