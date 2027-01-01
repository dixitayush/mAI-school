"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { Maximize, Pause, Play, Volume2, VolumeX } from "lucide-react";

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
  "flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white transition hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#a7efb8]";

export default function HeroVideo() {
  const reduceMotion = useReducedMotion();
  const videoRef = useRef(null);
  const stageRef = useRef(null);
  const railRef = useRef(null);
  const autoPausedRef = useRef(false);

  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [muted, setMuted] = useState(true);
  const [watching, setWatching] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(FALLBACK_DURATION);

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
    flat.set(watching || reduceMotion ? 1 : 0);
  }, [flat, watching, reduceMotion]);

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

  const play = useCallback(() => {
    autoPausedRef.current = false;
    videoRef.current.play().catch(() => setPlaying(false));
  }, []);

  const playWithSound = useCallback(
    (from) => {
      const v = videoRef.current;
      v.muted = false;
      v.currentTime = from;
      setTime(from);
      setWatching(true);
      play();
    },
    [play]
  );

  const togglePlay = () => {
    const v = videoRef.current;
    if (v.paused) play();
    else {
      autoPausedRef.current = false;
      v.pause();
    }
  };

  const seek = (seconds) => {
    videoRef.current.currentTime = seconds;
    setTime(seconds);
  };

  const toggleMute = () => {
    const v = videoRef.current;
    v.muted = !v.muted;
    if (!v.muted) setWatching(true);
  };

  const openFullscreen = () => {
    const v = videoRef.current;
    if (v.requestFullscreen) v.requestFullscreen();
    else v.webkitEnterFullscreen?.();
  };

  // Plays silently while on screen; pauses when scrolled away and resumes only if we paused it.
  useEffect(() => {
    const v = videoRef.current;
    v.muted = true;
    const saveData = navigator.connection?.saveData;
    const motionOff = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    autoPausedRef.current = !saveData && !motionOff;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && autoPausedRef.current) {
          play();
        } else if (!entry.isIntersecting && !v.paused && !document.fullscreenElement) {
          v.pause();
          autoPausedRef.current = true;
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(v);

    const onFullscreen = () => {
      v.controls = document.fullscreenElement === v;
    };
    document.addEventListener("fullscreenchange", onFullscreen);
    return () => {
      observer.disconnect();
      document.removeEventListener("fullscreenchange", onFullscreen);
    };
  }, [play]);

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
      role="region"
      aria-label="mAI-school product tour video"
      className="mx-auto w-full lg:w-[clamp(44rem,calc((100svh-21.5rem)*16/9),100%)]"
    >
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
              className="absolute inset-0 rounded-2xl border border-[#a7efb8]/15 bg-[#0c1a12] sm:rounded-3xl"
              style={{ transform: `translateZ(${z}px)` }}
            />
          ))}

          <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-[#07100b] sm:rounded-3xl">
            <div
              className="relative aspect-video bg-cover bg-center"
              style={{ backgroundImage: "url(/mAI-school_ad_poster.jpg)" }}
            >
              <video
                ref={videoRef}
                className={`h-full w-full cursor-pointer object-cover transition-opacity duration-500 ${started ? "opacity-100" : "opacity-0"}`}
                loop={!watching}
                muted
                playsInline
                preload="metadata"
                aria-label="mAI-school product tour"
                onClick={() => (watching ? togglePlay() : playWithSound(0))}
                onPlay={() => setPlaying(true)}
                onPlaying={() => setStarted(true)}
                onSeeked={() => setStarted(true)}
                onPause={() => setPlaying(false)}
                onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
                onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
                onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
              >
                <source src="/mAI-school_ad_720.mp4" type="video/mp4" media="(max-width: 767px)" />
                <source src="/mAI-school_ad.mp4" type="video/mp4" />
              </video>
            </div>
          </div>

          {!watching && (
            <button
              type="button"
              onClick={() => playWithSound(0)}
              className="absolute bottom-3 right-3 inline-flex h-11 items-center gap-2.5 rounded-full bg-[#a7efb8] pl-4 pr-5 text-sm font-semibold text-[#07100b] shadow-xl shadow-black/40 transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:bottom-6 sm:right-6 sm:h-14 sm:pl-5 sm:pr-7 sm:text-base"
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
              className="pointer-events-none absolute top-1/2 h-1.5 w-[3px] -translate-y-1/2 bg-[#07100b]"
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
        <button type="button" onClick={openFullscreen} aria-label="Full screen" className={iconButton}>
          <Maximize className="h-5 w-5" />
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
                seek(c.start);
                play();
              }}
              className={`relative h-11 shrink-0 whitespace-nowrap rounded-full px-4 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#a7efb8] ${
                isActive ? "text-[#07100b]" : "text-white/70 hover:text-white"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="hero-chapter"
                  transition={{ type: "spring", stiffness: 380, damping: 34 }}
                  className="absolute inset-0 rounded-full bg-[#a7efb8]"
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
  );
}
