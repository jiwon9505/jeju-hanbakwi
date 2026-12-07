// 배경음악 켜고 끄기.
// 1순위: 제주 밤바다 감성의 창작 어쿠스틱 기타 · 칼림바 BGM(/audio/jeju-night-bgm.mp3, CC0 오리지널)
// 2순위(폴백): 오디오 파일을 못 틀면 lib/explorer-music.ts 악보를 Web Audio 로 연주합니다.
// 브라우저는 사람이 누르기 전에는 소리를 못 내게 하므로, '탐험 시작'이나 음악 단추를 누를 때 켭니다.
"use client";

import { useEffect, useRef, useState } from "react";
import { beatsToSeconds, buildLoop, loopBeats, midiToHz, type NoteEvent } from "@/lib/explorer-music";

const PREF_KEY = "kid-explorer-music"; // 끈 사람은 다음에 와도 꺼진 채로
const BGM_SRC = "/audio/jeju-night-bgm.mp3";
const BGM_VOLUME = 0.2; // 바당이 · 크루 목소리와 영상 소리를 덮지 않게 은은하게
const SYNTH_VOLUME = 0.1;
const LOOKAHEAD_S = 0.4;
const TICK_MS = 120;

function readPref(): boolean {
  try {
    return window.localStorage.getItem(PREF_KEY) !== "off";
  } catch {
    return true;
  }
}

function writePref(on: boolean) {
  try {
    window.localStorage.setItem(PREF_KEY, on ? "on" : "off");
  } catch {
    // 저장소를 못 써도 음악은 켜고 끌 수 있습니다.
  }
}

/** 폴백용 음 하나: 마림바처럼 '똥' 하고 빨리 사그라지는 소리 */
function playNote(ctx: AudioContext, out: AudioNode, e: NoteEvent, at: number) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const melody = e.voice === "melody";
  osc.type = melody ? "triangle" : "sine";
  osc.frequency.value = midiToHz(e.midi);
  const len = Math.min(beatsToSeconds(e.beats), melody ? 0.7 : 1.1);
  const peak = melody ? 0.55 : 0.8;
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(peak, at + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + len);
  osc.connect(gain).connect(out);
  osc.start(at);
  osc.stop(at + len + 0.05);
}

export function useExplorerMusic() {
  const [playing, setPlaying] = useState(false);
  const [useSynthFallback, setUseSynthFallback] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const outRef = useRef<GainNode | null>(null);

  function ensureAudio() {
    if (audioRef.current) return audioRef.current;
    const audio = new Audio(BGM_SRC);
    audio.loop = true;
    audio.volume = BGM_VOLUME;
    audioRef.current = audio;
    return audio;
  }

  function ensureContext() {
    if (ctxRef.current) return ctxRef.current;
    const ctx = new AudioContext();
    const out = ctx.createGain();
    out.gain.value = SYNTH_VOLUME;
    const soft = ctx.createBiquadFilter();
    soft.type = "lowpass";
    soft.frequency.value = 2800;
    out.connect(soft).connect(ctx.destination);
    ctxRef.current = ctx;
    outRef.current = out;
    return ctx;
  }

  function startSynthFallback() {
    try {
      void ensureContext().resume();
      setUseSynthFallback(true);
      setPlaying(true);
    } catch {
      // Web Audio 도 못 쓰는 브라우저: 조용히 넘어갑니다.
    }
  }

  /** 켜기 — 반드시 누르기(클릭 · 키) 안에서 불러야 소리가 납니다. */
  function play(remember = true) {
    if (remember) writePref(true);
    try {
      if (typeof Audio === "undefined") {
        startSynthFallback();
        return;
      }
      const audio = ensureAudio();
      setUseSynthFallback(false);
      setPlaying(true);
      void audio.play().catch(() => {
        startSynthFallback();
      });
    } catch {
      startSynthFallback();
    }
  }

  function stop() {
    audioRef.current?.pause();
    void ctxRef.current?.suspend();
    setPlaying(false);
    writePref(false);
  }

  /** 시작 화면에서: 전에 끈 사람이면 켜지 않습니다. */
  function playIfWanted() {
    if (readPref()) play(false);
  }

  // 오디오 파일 폴백 시에만 Web Audio 악보를 반복 연주합니다.
  useEffect(() => {
    if (!playing || !useSynthFallback) return;
    const ctx = ctxRef.current;
    const out = outRef.current;
    if (!ctx || !out) return;
    const events = buildLoop();
    const loopS = beatsToSeconds(loopBeats());
    let loopStart = ctx.currentTime + 0.1;
    let next = 0;
    function schedule() {
      if (!ctx || !out) return;
      while (loopStart + beatsToSeconds(events[next].start) < ctx.currentTime + LOOKAHEAD_S) {
        const at = loopStart + beatsToSeconds(events[next].start);
        if (at >= ctx.currentTime) playNote(ctx, out, events[next], at);
        next += 1;
        if (next === events.length) {
          next = 0;
          loopStart += loopS;
        }
      }
    }
    schedule();
    const id = window.setInterval(schedule, TICK_MS);
    return () => window.clearInterval(id);
  }, [playing, useSynthFallback]);

  // 다른 탭으로 가면 쉬고, 돌아오면 이어서. 화면을 떠나면 소리를 닫습니다.
  useEffect(() => {
    function onVisible() {
      if (!playing) return;
      if (document.hidden) {
        audioRef.current?.pause();
        void ctxRef.current?.suspend();
      } else if (useSynthFallback) {
        void ctxRef.current?.resume();
      } else {
        void audioRef.current?.play().catch(() => {});
      }
    }
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [playing, useSynthFallback]);

  useEffect(
    () => () => {
      audioRef.current?.pause();
      audioRef.current = null;
      void ctxRef.current?.close();
    },
    [],
  );

  return { playing, toggle: () => (playing ? stop() : play()), playIfWanted };
}
