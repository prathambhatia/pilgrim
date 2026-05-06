"use client";

import { useState } from "react";
import Image from "next/image";
import useEmblaCarousel from "embla-carousel-react";

interface Props {
  images: string[];
  title: string;
}

export function Gallery({ images, title }: Props) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: false });
  const [selected, setSelected] = useState(0);

  const scrollTo = (index: number) => {
    setSelected(index);
    emblaApi?.scrollTo(index);
  };

  return (
    <div className="space-y-3">
      {/* Main carousel */}
      <div className="overflow-hidden rounded-3xl bg-slate-100" ref={emblaRef}>
        <div className="flex">
          {images.map((src, i) => (
            <div key={src} className="relative aspect-square min-w-full">
              <Image
                src={src}
                alt={`${title} ${i + 1}`}
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
                priority={i === 0}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="flex gap-2">
          {images.map((src, i) => (
            <button
              key={src}
              onClick={() => scrollTo(i)}
              className={`relative aspect-square w-16 flex-shrink-0 overflow-hidden rounded-xl transition ${
                selected === i
                  ? "ring-2 ring-[#8B1A1A] ring-offset-2"
                  : "ring-1 ring-slate-200 opacity-60 hover:opacity-100"
              }`}
            >
              <Image src={src} alt="" fill sizes="64px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
