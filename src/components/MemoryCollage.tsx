import React, { useEffect, useState } from "react";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import { BiText } from "./BiText";
import { useLanguage } from "../context/LanguageContext";

interface CollagePhoto {
  id: string;
  imageUrl: string;
  titleTe: string;
  titleEn: string;
  altTe: string;
  altEn: string;
  tilt: number;
}

const COLLAGE_PHOTOS: CollagePhoto[] = [
  {
    id: "photo-heart",
    imageUrl: "/assets/aistudio/image_c38474e8.png",
    titleTe: "ప్రేమ హృదయం",
    titleEn: "Forever Together",
    altTe: "తాతయ్య మరియు అమ్మమ్మ చేతులతో హృదయ చిహ్నం చేస్తున్న ఫోటో",
    altEn: "Thatha and Ammamma forming a heart together with their hands",
    tilt: -1.4,
  },
  {
    id: "photo-family-shelf",
    imageUrl: "/assets/aistudio/image_1d72a350.png",
    titleTe: "కుటుంబ ఆనందం",
    titleEn: "Family Portrait",
    altTe: "పుస్తకాల అలమారా ముందు కుటుంబ సభ్యులతో తాతయ్య",
    altEn: "Family portrait standing together in front of the bookshelf",
    tilt: 1.1,
  },
  {
    id: "photo-wedding",
    imageUrl: "/assets/aistudio/image_e40e54a6.png",
    titleTe: "మధుర వివాహ జ్ఞాపకం",
    titleEn: "Classic Wedding Memory",
    altTe: "తాతయ్య మరియు అమ్మమ్మ పాత వివాహ ఫోటో",
    altEn: "Classic black-and-white wedding photograph of Thatha and Ammamma",
    tilt: 1.5,
  },
  {
    id: "photo-young-thatha",
    imageUrl: "/assets/aistudio/image_5fad17e5.png",
    titleTe: "చిరునవ్వుల తాతయ్య",
    titleEn: "Young Thatha's Smile",
    altTe: "యువకుడిగా తాతయ్య చిరునవ్వుతో ఉన్న పాత ఫోటో",
    altEn: "Vintage portrait of young Thatha smiling warmly",
    tilt: -1.2,
  },
  {
    id: "photo-porch",
    imageUrl: "/assets/aistudio/image_e952be9f.png",
    titleTe: "ఇంటి వసారాలో తాతయ్య",
    titleEn: "Relaxing at Home",
    altTe: "వసారాలో కుర్చీలో కూర్చున్న తాతయ్య ఫోటో",
    altEn: "Thatha relaxing peacefully in his chair on the porch",
    tilt: -1.3,
  },
  {
    id: "photo-anime-hero",
    imageUrl: "/assets/aistudio/image_be2cf959.png",
    titleTe: "మన స్టైలిష్ తాతయ్య",
    titleEn: "Our Legend in Style",
    altTe: "కళ్లద్దాలు పట్టుకుని నవ్వుతున్న తాతయ్య యానిమే చిత్రం",
    altEn: "Stylized anime portrait of Thatha smiling while holding his glasses",
    tilt: 1.3,
  },
];

export function MemoryCollage() {
  const { language } = useLanguage();
  const isTelugu = language === "te";
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const selectedPhoto =
    selectedIndex !== null ? COLLAGE_PHOTOS[selectedIndex] : null;

  useEffect(() => {
    if (selectedIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedIndex(null);
      } else if (e.key === "ArrowRight") {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev + 1) % COLLAGE_PHOTOS.length,
        );
      } else if (e.key === "ArrowLeft") {
        setSelectedIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + COLLAGE_PHOTOS.length) % COLLAGE_PHOTOS.length,
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedIndex]);

  return (
    <section
      id="memories"
      className="relative z-10 mx-auto w-full max-w-[1220px] px-5 py-16 md:px-8 md:py-22"
    >
      {/* Section Header */}
      <div className="mb-10">
        <BiText
          te="మధుర జ్ఞాపకాల కొల్లాజ్"
          en="Cherished Memory Collage"
          teClassName="font-telugu-display text-3xl md:text-[2.4rem] text-[#f9f5eb] text-balance"
        />
      </div>

      {/* Masonry Polaroid Collage — preserves each photo's exact natural framing with zero cropping */}
      <div className="columns-1 gap-7 space-y-7 sm:columns-2 lg:columns-3">
        {COLLAGE_PHOTOS.map((photo, index) => (
          <button
            key={photo.id}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setSelectedIndex(index);
            }}
            style={{ transform: `rotate(${photo.tilt}deg)` }}
            className="group block w-full break-inside-avoid overflow-hidden rounded-2xl border border-[#e9dec4]/25 bg-[#f7f2e6] p-3 pb-4 text-left shadow-[0_14px_34px_rgba(8,18,36,0.4)] transition-all duration-300 ease-out hover:!rotate-0 hover:-translate-y-1.5 hover:shadow-[0_22px_46px_rgba(8,18,36,0.55)] focus-visible:outline-2 cursor-pointer"
          >
            <div className="overflow-hidden rounded-xl bg-[#21395e]">
              <img
                src={photo.imageUrl}
                alt={isTelugu ? photo.altTe : photo.altEn}
                referrerPolicy="no-referrer"
                className="block h-auto w-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.025]"
              />
            </div>

            <div className="mt-3 px-1.5">
              <BiText
                te={photo.titleTe}
                en={photo.titleEn}
                teClassName="text-base font-bold text-[#1b2b44]"
              />
            </div>
          </button>
        ))}
      </div>

      {/* Fullscreen Photo Lightbox */}
      {selectedPhoto && selectedIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f1c30]/92 p-4 backdrop-blur-sm"
          onClick={() => setSelectedIndex(null)}
          role="dialog"
          aria-modal="true"
          aria-label={isTelugu ? selectedPhoto.altTe : selectedPhoto.altEn}
        >
          <div
            className="relative w-full max-w-[900px] overflow-hidden rounded-2xl border border-[#f6c453]/35 bg-[#1f365c] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative flex max-h-[78vh] items-center justify-center bg-[#13233b] p-3">
              <img
                src={selectedPhoto.imageUrl}
                alt={isTelugu ? selectedPhoto.altTe : selectedPhoto.altEn}
                referrerPolicy="no-referrer"
                className="max-h-[74vh] w-auto max-w-full rounded-lg object-contain"
              />

              <button
                type="button"
                onClick={() => setSelectedIndex(null)}
                aria-label={isTelugu ? "మూసివేయి" : "Close photo viewer"}
                className="absolute top-3 right-3 flex h-10 w-10 items-center justify-center rounded-lg border border-[#4b72ab] bg-[#1b3052]/90 text-[#f9f5eb] hover:bg-[#2c4a79] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>

              <button
                type="button"
                onClick={() =>
                  setSelectedIndex(
                    (selectedIndex - 1 + COLLAGE_PHOTOS.length) %
                      COLLAGE_PHOTOS.length,
                  )
                }
                aria-label={isTelugu ? "మునుపటి ఫోటో" : "Previous photo"}
                className="absolute top-1/2 left-3 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-lg border border-[#4b72ab] bg-[#1b3052]/85 text-[#f9f5eb] hover:bg-[#2c4a79] cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              <button
                type="button"
                onClick={() =>
                  setSelectedIndex((selectedIndex + 1) % COLLAGE_PHOTOS.length)
                }
                aria-label={isTelugu ? "తరువాతి ఫోటో" : "Next photo"}
                className="absolute top-1/2 right-3 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-lg border border-[#4b72ab] bg-[#1b3052]/85 text-[#f9f5eb] hover:bg-[#2c4a79] cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            <div className="flex items-center justify-between gap-4 px-6 py-4">
              <BiText
                te={selectedPhoto.titleTe}
                en={selectedPhoto.titleEn}
                teClassName="text-lg font-bold text-[#ffd97d]"
              />
              <span className="font-en text-xs font-medium tabular-nums text-[#b9cde8]">
                {selectedIndex + 1} / {COLLAGE_PHOTOS.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
