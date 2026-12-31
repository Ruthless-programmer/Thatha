import React, { useEffect, useRef, useState } from "react";
import { Volume2, Square, Maximize2, X, Loader2, Play } from "lucide-react";
import { BiText } from "./BiText";
import { useLanguage } from "../context/LanguageContext";

interface SpeechSegment {
  speaker: "Narrator" | "Thatha";
  text: string;
  style?: string;
}

interface ComicPanel {
  number: number;
  labelTe: string;
  labelEn: string;
  telugu: string;
  english: string;
  segmentsTe: SpeechSegment[];
  segmentsEn: SpeechSegment[];
}

const COMIC_PANELS: ComicPanel[] = [
  {
    number: 1,
    labelTe: "మొదటి భాగం",
    labelEn: "Panel 1",
    telugu: "ప్రతి కుటుంబానికి ఒక హీరో ఉంటారు... మా కుటుంబంలో ఒక ప్రత్యేకమైన హీరో ఉన్నారు... \"పుట్టినరోజు జరుపుకుంటున్న కుర్రాడు ఎవరు?\"",
    english: "Every family has a hero... Ours has a special one... \"Who's the birthday boy?\"",
    segmentsTe: [
      {
        speaker: "Narrator",
        text: "ప్రతి కుటుంబానికి ఒక హీరో ఉంటారు... మా కుటుంబంలో ఒక ప్రత్యేకమైన హీరో ఉన్నారు...",
        style: "Warm, affectionate Telugu storyteller introducing a beloved grandfather",
      },
      {
        speaker: "Narrator",
        text: "<laugh> పుట్టినరోజు జరుపుకుంటున్న కుర్రాడు ఎవరు?",
        style: "Playful, loving Telugu grandmother teasing her husband on his birthday",
      },
    ],
    segmentsEn: [
      {
        speaker: "Narrator",
        text: "Every family has a hero... Ours has a special one...",
        style: "Warm, affectionate storyteller introducing a beloved grandfather",
      },
      {
        speaker: "Narrator",
        text: "<laugh> Who's the birthday boy?",
        style: "Playful, loving grandmother teasing her husband on his birthday",
      },
    ],
  },
  {
    number: 2,
    labelTe: "రెండవ భాగం",
    labelEn: "Panel 2",
    telugu: "ఇదంతా ఒక యువకుడు, ఒక కలతో మొదలైంది... \"మరింత మంచి రేపటిని నిర్మిద్దాం!\"",
    english: "It all began with a young man and a dream... \"Let's build a better tomorrow!\"",
    segmentsTe: [
      {
        speaker: "Narrator",
        text: "ఇదంతా ఒక యువకుడు, ఒక కలతో మొదలైంది...",
        style: "Nostalgic, hopeful Telugu storyteller looking back at youth",
      },
      {
        speaker: "Thatha",
        text: "<breath> మరింత మంచి రేపటిని నిర్మిద్దాం!",
        style: "Hopeful, determined young-at-heart Telugu man full of pride and optimism",
      },
    ],
    segmentsEn: [
      {
        speaker: "Narrator",
        text: "It all began with a young man and a dream...",
        style: "Nostalgic, hopeful storyteller looking back at youth",
      },
      {
        speaker: "Thatha",
        text: "<breath> Let's build a better tomorrow!",
        style: "Hopeful, determined man full of pride and optimism",
      },
    ],
  },
  {
    number: 3,
    labelTe: "మూడవ భాగం",
    labelEn: "Panel 3",
    telugu: "భిలాయ్ స్టీల్ ప్లాంట్‌లో 42 ఏళ్లు... అంకితభావంతో నిండిన జీవితం! \"ఉక్కు దానంతట అదే తయారవదు!\"",
    english: "42 years at Bhilai Steel Plant... A lifetime of dedication! \"Steel doesn't make itself!\"",
    segmentsTe: [
      {
        speaker: "Narrator",
        text: "భిలాయ్ స్టీల్ ప్లాంట్‌లో నలభై రెండు ఏళ్లు... అంకితభావంతో నిండిన జీవితం!",
        style: "Proud, admiring Telugu storyteller honoring hard work and dedication",
      },
      {
        speaker: "Thatha",
        text: "ఉక్కు దానంతట అదే తయారవదు!",
        style: "Confident, hardworking, lightly humorous Telugu grandfather smiling with pride",
      },
    ],
    segmentsEn: [
      {
        speaker: "Narrator",
        text: "42 years at Bhilai Steel Plant... A lifetime of dedication!",
        style: "Proud, admiring storyteller honoring hard work and dedication",
      },
      {
        speaker: "Thatha",
        text: "Steel doesn't make itself!",
        style: "Confident, hardworking, lightly humorous grandfather smiling with pride",
      },
    ],
  },
  {
    number: 4,
    labelTe: "నాల్గవ భాగం",
    labelEn: "Panel 4",
    telugu: "42 అద్భుతమైన సంవత్సరాల తర్వాత, పదవీ విరమణ సమయం వచ్చింది. \"చివరికి, నా తదుపరి షిఫ్ట్ ఇంట్లోనే!\"",
    english: "After 42 incredible years, it was time to retire. \"Finally, my next shift is at home!\"",
    segmentsTe: [
      {
        speaker: "Narrator",
        text: "నలభై రెండు అద్భుతమైన సంవత్సరాల తర్వాత, పదవీ విరమణ సమయం వచ్చింది.",
        style: "Warm, celebratory Telugu narrator marking a proud milestone",
      },
      {
        speaker: "Thatha",
        text: "<laugh> చివరికి, నా తదుపరి షిఫ్ట్ ఇంట్లోనే!",
        style: "Happy, cheeky Telugu grandfather chuckling warmly at his own joke",
      },
    ],
    segmentsEn: [
      {
        speaker: "Narrator",
        text: "After 42 incredible years, it was time to retire.",
        style: "Warm, celebratory narrator marking a proud milestone",
      },
      {
        speaker: "Thatha",
        text: "<laugh> Finally, my next shift is at home!",
        style: "Happy, cheeky grandfather chuckling warmly at his own joke",
      },
    ],
  },
  {
    number: 5,
    labelTe: "ఐదవ భాగం",
    labelEn: "Panel 5",
    telugu: "కానీ పదవీ విరమణ అంటే వేగం తగ్గడం కాదు... \"నా దగ్గర ఒక జోక్ ఉంది!\" \"మళ్లీ మొదలైంది!\"",
    english: "But retirement didn't mean slowing down... \"I've got a joke!\" \"Here we go again!\"",
    segmentsTe: [
      {
        speaker: "Narrator",
        text: "కానీ పదవీ విరమణ అంటే వేగం తగ్గడం కాదు...",
        style: "Playful, upbeat Telugu storyteller building up to a funny moment",
      },
      {
        speaker: "Thatha",
        text: "నా దగ్గర ఒక జోక్ ఉంది!",
        style: "Mischievous, delighted Telugu grandfather raising a finger excitedly",
      },
      {
        speaker: "Narrator",
        text: "<laugh> మళ్లీ మొదలైంది!",
        style: "Lighthearted, amused family laughing lovingly together",
      },
    ],
    segmentsEn: [
      {
        speaker: "Narrator",
        text: "But retirement didn't mean slowing down...",
        style: "Playful, upbeat storyteller building up to a funny moment",
      },
      {
        speaker: "Thatha",
        text: "I've got a joke!",
        style: "Mischievous, delighted grandfather raising a finger excitedly",
      },
      {
        speaker: "Narrator",
        text: "<laugh> Here we go again!",
        style: "Lighthearted, amused family laughing lovingly together",
      },
    ],
  },
  {
    number: 6,
    labelTe: "ఆరవ భాగం",
    labelEn: "Panel 6",
    telugu: "ఆయన జోకులు ఒక సాధారణ రోజును కూడా వేడుకలా మార్చేసేవి. \"నవ్వడం కూడా ముఖ్యమైన పనే!\"",
    english: "His jokes could turn an ordinary day into a celebration. \"Laughter is also important work!\"",
    segmentsTe: [
      {
        speaker: "Narrator",
        text: "ఆయన జోకులు ఒక సాధారణ రోజును కూడా వేడుకలా మార్చేసేవి.",
        style: "Bright, smiling Telugu storyteller filled with family joy",
      },
      {
        speaker: "Thatha",
        text: "<laugh> నవ్వడం కూడా ముఖ్యమైన పనే!",
        style: "Jolly, wise Telugu grandfather beaming with laughter",
      },
    ],
    segmentsEn: [
      {
        speaker: "Narrator",
        text: "His jokes could turn an ordinary day into a celebration.",
        style: "Bright, smiling storyteller filled with family joy",
      },
      {
        speaker: "Thatha",
        text: "<laugh> Laughter is also important work!",
        style: "Jolly, wise grandfather beaming with laughter",
      },
    ],
  },
  {
    number: 7,
    labelTe: "ఏడవ భాగం",
    labelEn: "Panel 7",
    telugu: "దయగల హృదయం, కష్టపడే తత్వం, మరియు ఎప్పటికీ గుర్తుండిపోయే జీవిత పాఠాలు.",
    english: "A kind heart, a hardworking spirit, and lessons that last forever.",
    segmentsTe: [
      {
        speaker: "Narrator",
        text: "దయగల హృదయం, కష్టపడే తత్వం, మరియు ఎప్పటికీ గుర్తుండిపోయే జీవిత పాఠాలు.",
        style: "Tender, heartfelt, reflective Telugu storyteller speaking with deep gratitude",
      },
    ],
    segmentsEn: [
      {
        speaker: "Narrator",
        text: "A kind heart, a hardworking spirit, and lessons that last forever.",
        style: "Tender, heartfelt, reflective storyteller speaking with deep gratitude",
      },
    ],
  },
  {
    number: 8,
    labelTe: "ఎనిమిదవ భాగం",
    labelEn: "Panel 8",
    telugu: "82 ఏళ్లు. లెక్కలేనన్ని జ్ఞాపకాలు. ఒక అద్భుతమైన ప్రయాణం. \"82వ పుట్టినరోజు శుభాకాంక్షలు, తాతయ్య!\" \"కేవలం 82 ఏళ్లేనా? నేను ఇప్పుడే మొదలుపెడుతున్నాను!\"",
    english: "82 years. Countless memories. One remarkable journey. \"HAPPY 82ND BIRTHDAY, THATHA!\" \"Only 82? I'm just getting started!\"",
    segmentsTe: [
      {
        speaker: "Narrator",
        text: "ఎనభై రెండు ఏళ్లు. లెక్కలేనన్ని జ్ఞాపకాలు. ఒక అద్భుతమైన ప్రయాణం.",
        style: "Warm, proud, emotional Telugu narrator celebrating a remarkable life",
      },
      {
        speaker: "Narrator",
        text: "ఎనభై రెండవ పుట్టినరోజు శుభాకాంక్షలు, తాతయ్య!",
        style: "Cheerful, ecstatic family shouting birthday wishes together",
      },
      {
        speaker: "Thatha",
        text: "<laugh> కేవలం ఎనభై రెండు ఏళ్లేనా? నేను ఇప్పుడే మొదలుపెడుతున్నాను!",
        style: "Spirited, witty, joyful Telugu grandfather bursting with youthful energy",
      },
    ],
    segmentsEn: [
      {
        speaker: "Narrator",
        text: "82 years. Countless memories. One remarkable journey.",
        style: "Warm, proud, emotional narrator celebrating a remarkable life",
      },
      {
        speaker: "Narrator",
        text: "Happy 82nd birthday, Thatha!",
        style: "Cheerful, ecstatic family shouting birthday wishes together",
      },
      {
        speaker: "Thatha",
        text: "<laugh> Only 82? I'm just getting started!",
        style: "Spirited, witty, joyful grandfather bursting with youthful energy",
      },
    ],
  },
  {
    number: 9,
    labelTe: "తొమ్మిదవ భాగం",
    labelEn: "Panel 9",
    telugu: "42 ఏళ్లు ఉక్కును నిర్మించారు. 82 ఏళ్లు జ్ఞాపకాలను నిర్మించారు. జీవితాంతం మమ్మల్ని నవ్వించారు. తాతయ్య, మేమంతా మిమ్మల్ని ఎంతో ప్రేమిస్తున్నాము!",
    english: "42 years building steel. 82 years building memories. A lifetime making us smile. WE LOVE YOU, THATHA!",
    segmentsTe: [
      {
        speaker: "Narrator",
        text: "నలభై రెండు ఏళ్లు ఉక్కును నిర్మించారు. ఎనభై రెండు ఏళ్లు జ్ఞాపకాలను నిర్మించారు. జీవితాంతం మమ్మల్ని నవ్వించారు. <breath> తాతయ్య, మేమంతా మిమ్మల్ని ఎంతో ప్రేమిస్తున్నాము!",
        style: "Deeply loving, emotional, gentle Telugu storyteller ending on a warm sunset tribute",
      },
    ],
    segmentsEn: [
      {
        speaker: "Narrator",
        text: "42 years building steel. 82 years building memories. A lifetime making us smile. <breath> We love you, Thatha!",
        style: "Deeply loving, emotional, gentle storyteller ending on a warm sunset tribute",
      },
    ],
  },
];

const FULL_TELUGU_SEGMENTS: SpeechSegment[] = COMIC_PANELS.flatMap((p) => p.segmentsTe);
const FULL_ENGLISH_SEGMENTS: SpeechSegment[] = COMIC_PANELS.flatMap((p) => p.segmentsEn);

interface ComicShowcaseProps {
  onBeforeSpeak?: () => void;
  onAfterSpeak?: () => void;
}

export function ComicShowcase({ onBeforeSpeak, onAfterSpeak }: ComicShowcaseProps) {
  const { language } = useLanguage();
  const isTelugu = language === "te";
  const [isLoading, setIsLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activePanel, setActivePanel] = useState<number | "all" | null>(null);
  const [errorTe, setErrorTe] = useState<string | null>(null);
  const [errorEn, setErrorEn] = useState<string | null>(null);
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const [imageError, setImageError] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlCacheRef = useRef<Map<string, string>>(new Map());
  const speechSessionRef = useRef(0);

  const stopPlayback = (notifyAfter = true) => {
    speechSessionRef.current += 1;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
    setActivePanel(null);
    if (notifyAfter) {
      onAfterSpeak?.();
    }
  };

  useEffect(() => {
    const cache = audioUrlCacheRef.current;
    return () => {
      speechSessionRef.current += 1;
      if (audioRef.current) {
        audioRef.current.pause();
      }
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      cache.forEach((url) => URL.revokeObjectURL(url));
      cache.clear();
    };
  }, []);

  useEffect(() => {
    if (!isZoomOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsZoomOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isZoomOpen]);

  const speakWithBrowserFallback = (
    segments: SpeechSegment[],
    ttsLang: "te-IN" | "en-US",
    sessionId: number,
  ): boolean => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      return false;
    }

    const synth = window.speechSynthesis;
    const cleaned = segments
      .map((s) => ({
        speaker: s.speaker,
        text: s.text.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(),
      }))
      .filter((s) => s.text.length > 0);

    if (cleaned.length === 0) {
      return false;
    }

    const langPrefix = ttsLang.toLowerCase().split("-")[0];
    const voices = synth.getVoices();
    const matchedVoice =
      voices.find((v) => v.lang.toLowerCase() === ttsLang.toLowerCase()) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix)) ||
      null;

    synth.cancel();
    setIsPlaying(true);

    const speakAt = (idx: number) => {
      if (speechSessionRef.current !== sessionId) return;
      if (idx >= cleaned.length) {
        setIsPlaying(false);
        setActivePanel(null);
        onAfterSpeak?.();
        return;
      }

      const item = cleaned[idx];
      const utterance = new SpeechSynthesisUtterance(item.text);
      utterance.lang = ttsLang;
      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }
      utterance.rate = item.speaker === "Thatha" ? 0.92 : 0.96;
      utterance.pitch = item.speaker === "Thatha" ? 0.9 : 1.02;

      utterance.onend = () => {
        speakAt(idx + 1);
      };
      utterance.onerror = (ev) => {
        if (ev.error === "canceled" || ev.error === "interrupted") return;
        if (speechSessionRef.current !== sessionId) return;
        setIsPlaying(false);
        setActivePanel(null);
        setErrorTe("తెలుగు వాయిస్ ప్లే చేయలేకపోయాము. దయచేసి మళ్లీ ప్రయత్నించండి.");
        setErrorEn("Could not play narration in this browser.");
        onAfterSpeak?.();
      };

      synth.speak(utterance);
    };

    speakAt(0);
    return true;
  };

  const speakComic = async (segments: SpeechSegment[], target: number | "all") => {
    // Clicking the currently playing target stops it
    if (isPlaying && activePanel === target) {
      stopPlayback(true);
      return;
    }

    stopPlayback(false);
    const sessionId = speechSessionRef.current;
    setErrorTe(null);
    setErrorEn(null);
    setActivePanel(target);
    setIsLoading(true);
    onBeforeSpeak?.();

    const ttsLang = isTelugu ? "te-IN" : "en-US";
    const cacheKey = `v3::${ttsLang}::${JSON.stringify(segments)}`;

    try {
      let objectUrl = audioUrlCacheRef.current.get(cacheKey);

      if (!objectUrl) {
        const res = await fetch("/api/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ segments, language: ttsLang }),
        });

        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data?.audioBase64) {
          throw new Error(
            JSON.stringify({
              te: data?.error || "తెలుగు ఆడియోను ప్లే చేయలేకపోయాము. దయచేసి మళ్లీ ప్రయత్నించండి.",
              en: data?.errorEn || "Could not play narration. Please try again.",
            }),
          );
        }

        const binaryStr = atob(data.audioBase64);
        const bytes = new Uint8Array(binaryStr.length);
        for (let i = 0; i < binaryStr.length; i++) {
          bytes[i] = binaryStr.charCodeAt(i);
        }
        const blob = new Blob([bytes], { type: data.mimeType || "audio/wav" });
        objectUrl = URL.createObjectURL(blob);
        audioUrlCacheRef.current.set(cacheKey, objectUrl);
      }

      if (speechSessionRef.current !== sessionId) return;

      const audio = new Audio(objectUrl);
      audioRef.current = audio;

      audio.onended = () => {
        if (speechSessionRef.current !== sessionId) return;
        setIsPlaying(false);
        setActivePanel(null);
        audioRef.current = null;
        onAfterSpeak?.();
      };

      audio.onerror = () => {
        if (speechSessionRef.current !== sessionId) return;
        setIsPlaying(false);
        setActivePanel(null);
        audioRef.current = null;
        setErrorTe("ఆడియో ఫైల్‌ను ప్లే చేయడంలో సమస్య వచ్చింది.");
        setErrorEn("There was a problem playing the generated audio.");
        onAfterSpeak?.();
      };

      await audio.play();
      if (speechSessionRef.current === sessionId) {
        setIsPlaying(true);
      }
    } catch (err: unknown) {
      if (speechSessionRef.current !== sessionId) return;

      // Fall back to the browser's built-in voice so free static hosts work seamlessly.
      if (speakWithBrowserFallback(segments, ttsLang, sessionId)) {
        return;
      }

      let te = "తెలుగు వాయిస్ ప్లే చేయలేకపోయాము. దయచేసి మళ్లీ ప్రయత్నించండి.";
      let en = "Failed to play Telugu audio. Please try again.";
      if (err instanceof Error) {
        try {
          const parsed = JSON.parse(err.message);
          if (parsed?.te) te = parsed.te;
          if (parsed?.en) en = parsed.en;
        } catch {
          en = err.message || en;
        }
      }
      setErrorTe(te);
      setErrorEn(en);
      setActivePanel(null);
      onAfterSpeak?.();
    } finally {
      if (speechSessionRef.current === sessionId) {
        setIsLoading(false);
      }
    }
  };

  return (
    <section
      id="comic"
      className="relative z-10 mx-auto w-full max-w-[1220px] px-5 py-16 md:px-8 md:py-22"
    >
      {/* Section Header */}
      <div className="mb-10 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <BiText
            te="మన తాతయ్య కథా చిత్రం"
            en="Our Thatha's Legend Comic"
            teClassName="font-telugu-display text-3xl md:text-[2.4rem] text-[#f9f5eb] text-balance"
          />
        </div>
        <div className="text-sm text-[#c9daf0]">
          <BiText
            te="తెలుగు అనువాదం · ఆడియో పఠనం"
            en="Comic narration & text-to-speech"
          />
        </div>
      </div>

      {/* Main Split Layout: Comic Image + Text-to-Speech Panel right beside it */}
      <div className="grid grid-cols-1 items-stretch gap-7 lg:grid-cols-12">
        {/* Left: Full Comic Image */}
        <div className="lg:col-span-7 flex flex-col justify-center">
          <div className="group relative overflow-hidden rounded-2xl border border-[#f6c453]/30 bg-[#182b47] p-3 shadow-[0_18px_48px_rgba(8,18,36,0.45)]">
            {!imageError ? (
              <>
                <img
                  src="/assets/aistudio/image_f75ac0d0.png"
                  alt="మన తాతయ్య 82వ పుట్టినరోజు మరియు భిలాయ్ స్టీల్ ప్లాంట్ కామిక్ | Thatha's 82nd Birthday Bhilai Steel Plant comic strip"
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  onClick={() => setIsZoomOpen(true)}
                  className="w-full h-auto cursor-zoom-in rounded-xl object-contain transition-transform duration-300 ease-out group-hover:scale-[1.008]"
                />
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsZoomOpen(true);
                  }}
                  aria-label="Zoom comic image"
                  className="absolute right-5 bottom-5 flex items-center gap-2 rounded-lg border border-[#f6c453]/40 bg-[#1c3152]/90 px-3.5 py-2 text-[#f9f5eb] transition-colors hover:bg-[#2c4a79] focus-visible:outline-2"
                >
                  <Maximize2 className="h-4 w-4 text-[#ffd97d]" />
                  <BiText
                    te="పెద్దదిగా చూడండి"
                    en="Zoom"
                    teClassName="text-xs font-semibold leading-none"
                    enClassName="text-[10px] leading-none text-[#c9daf0]"
                  />
                </button>
              </>
            ) : (
              <div className="flex aspect-[1.12/1] w-full flex-col items-center justify-center rounded-xl bg-[#243f69] p-8 text-center">
                <BiText
                  te="కామిక్ చిత్రం లోడ్ కాలేదు"
                  en="Comic image could not be loaded"
                  align="center"
                  teClassName="text-xl font-bold text-[#ffd97d]"
                  enClassName="text-sm text-[#c9daf0] mt-2"
                />
              </div>
            )}
          </div>
        </div>

        {/* Right: Telugu Text-to-Speech Button & Accurate Panel Translations */}
        <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-[#3c5f94]/70 bg-[#233c63]/92 p-6 shadow-[0_14px_38px_rgba(8,18,36,0.35)]">
          <div>
            {/* Primary Text-to-Speech Button directly next to the comic */}
            <div className="mb-6">
              <BiText
                te="కామిక్‌ను తెలుగులో వినండి"
                en="Listen to this comic aloud"
                teClassName="text-xl font-bold text-[#ffd97d]"
                enClassName="text-xs text-[#c9daf0] mt-1"
              />

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  speakComic(isTelugu ? FULL_TELUGU_SEGMENTS : FULL_ENGLISH_SEGMENTS, "all");
                }}
                disabled={isLoading && activePanel === "all"}
                className={`mt-4 flex w-full min-h-[58px] items-center justify-between gap-4 rounded-xl px-5 py-3.5 transition-all duration-200 focus-visible:outline-2 cursor-pointer ${
                  isPlaying && activePanel === "all"
                    ? "bg-[#ff8fab] text-[#1a2436] shadow-[0_8px_24px_rgba(255,143,171,0.32)]"
                    : "bg-[#f6c453] text-[#17263d] hover:bg-[#ffd97d] shadow-[0_8px_24px_rgba(246,196,83,0.28)]"
                } disabled:opacity-80`}
              >
                <div className="flex items-center gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#17263d]/12">
                    {isLoading && activePanel === "all" ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : isPlaying && activePanel === "all" ? (
                      <Square className="h-4 w-4 fill-current" />
                    ) : (
                      <Volume2 className="h-5 w-5" />
                    )}
                  </span>
                  <BiText
                    te={
                      isLoading && activePanel === "all"
                        ? "తెలుగు ఆడియో సిద్ధమవుతోంది..."
                        : isPlaying && activePanel === "all"
                          ? "పఠనాన్ని ఆపండి"
                          : "తెలుగులో చదివి వినిపించండి"
                    }
                    en={
                      isLoading && activePanel === "all"
                        ? "Preparing narration..."
                        : isPlaying && activePanel === "all"
                          ? "Stop reading"
                          : "Read full comic aloud"
                    }
                    teClassName="text-base font-bold text-[#17263d]"
                  />
                </div>

                {isPlaying && activePanel === "all" && (
                  <div className="flex h-5 items-end gap-1" aria-hidden="true">
                    <span className="sound-bar h-3 w-1 rounded-full bg-[#17263d]" />
                    <span
                      className="sound-bar h-5 w-1 rounded-full bg-[#17263d]"
                      style={{ animationDelay: "0.18s" }}
                    />
                    <span
                      className="sound-bar h-4 w-1 rounded-full bg-[#17263d]"
                      style={{ animationDelay: "0.35s" }}
                    />
                  </div>
                )}
              </button>

              {errorTe && (
                <div
                  role="alert"
                  className="mt-3 rounded-lg border border-[#ff8fab]/50 bg-[#3a2845]/90 px-4 py-2.5"
                >
                  <BiText
                    te={errorTe}
                    en={errorEn || ""}
                    teClassName="text-xs font-semibold text-[#ffd1dc]"
                    enClassName="text-[11px] text-[#f2bcc9]"
                  />
                </div>
              )}
            </div>

            {/* Divider */}
            <div className="mb-4 border-t border-[#3c5f94]/70" />

            {/* Panel-by-panel narration */}
            <div className="max-h-[460px] space-y-2.5 overflow-y-auto pr-1.5 lg:max-h-[500px]">
              {COMIC_PANELS.map((panel) => {
                const isThisLoading = isLoading && activePanel === panel.number;
                const isThisPlaying = isPlaying && activePanel === panel.number;

                return (
                  <div
                    key={panel.number}
                    className={`rounded-xl px-3.5 py-2.5 transition-colors duration-200 ${
                      isThisPlaying
                        ? "bg-[#2f4f80] ring-1 ring-[#f6c453]/60"
                        : "hover:bg-[#2a4774]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="mb-1 text-xs font-semibold text-[#ffd97d]">
                          <BiText te={panel.labelTe} en={panel.labelEn} />
                        </div>
                        <p
                          className={
                            isTelugu
                              ? "font-telugu text-[14px] leading-relaxed text-[#f9f5eb]"
                              : "font-en text-[14px] leading-relaxed text-[#f9f5eb]"
                          }
                        >
                          {isTelugu ? panel.telugu : panel.english}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          speakComic(isTelugu ? panel.segmentsTe : panel.segmentsEn, panel.number);
                        }}
                        aria-label={
                          isTelugu
                            ? `భాగం ${panel.number} తెలుగులో వినండి`
                            : `Read panel ${panel.number} aloud`
                        }
                        title={isTelugu ? "ఈ భాగాన్ని తెలుగులో వినండి" : "Listen to this panel"}
                        className={`mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                          isThisPlaying
                            ? "border-[#f6c453] bg-[#f6c453] text-[#17263d]"
                            : "border-[#4b72ab] bg-[#1f365a] text-[#ffd97d] hover:bg-[#315287]"
                        }`}
                      >
                        {isThisLoading ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : isThisPlaying ? (
                          <Square className="h-3.5 w-3.5 fill-current" />
                        ) : (
                          <Play className="h-3.5 w-3.5 fill-current" />
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen Comic Zoom Lightbox */}
      {isZoomOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f1c30]/92 p-4 backdrop-blur-sm"
          onClick={() => setIsZoomOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Comic fullscreen viewer"
        >
          <div
            className="relative max-h-[92vh] w-full max-w-[1080px] overflow-auto rounded-2xl border border-[#f6c453]/35 bg-[#1a2e4d] p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between gap-4">
              <BiText
                te="మన తాతయ్య కథా చిత్రం"
                en="Our Thatha's Legend Comic"
                teClassName="text-lg font-bold text-[#ffd97d]"
                enClassName="text-xs text-[#c9daf0]"
              />
              <button
                type="button"
                onClick={() => setIsZoomOpen(false)}
                aria-label="Close zoomed comic"
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#4b72ab] bg-[#243f69] text-[#f9f5eb] hover:bg-[#315287] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <img
              src="/assets/aistudio/image_f75ac0d0.png"
              alt="మన తాతయ్య 82వ పుట్టినరోజు మరియు భిలాయ్ స్టీల్ ప్లాంట్ కామిక్ | Thatha's 82nd Birthday Bhilai Steel Plant comic strip"
              referrerPolicy="no-referrer"
              className="mx-auto h-auto max-h-[78vh] w-full rounded-xl object-contain"
            />
          </div>
        </div>
      )}
    </section>
  );
}
