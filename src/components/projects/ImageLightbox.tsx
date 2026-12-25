"use client";

import { useEffect } from "react";
import Image from "next/image";

type Props = {
  images: string[];
  currentIndex: number;
  onClose: () => void;
  onNext: () => void;
  onPrevious: () => void;
};

export default function ImageLightbox({
  images,
  currentIndex,
  onClose,
  onNext,
  onPrevious,
}: Props) {
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      switch (e.key) {
        case "Escape":
          onClose();
          break;
        case "ArrowRight":
          onNext();
          break;
        case "ArrowLeft":
          onPrevious();
          break;
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [onClose, onNext, onPrevious]);

  return (
    <div
      className="
        fixed
        inset-0
        z-[999]
        bg-black/90
        backdrop-blur-md
        flex
        items-center
        justify-center
        p-2
        md:p-8
      "
      onClick={onClose}
    >
      {/* Previous */}

      <button
        onClick={(e) => {
          e.stopPropagation();
          onPrevious();
        }}
        aria-label="Previous image"
        className="
          absolute
          bottom-16
          left-6
          md:bottom-auto
          md:left-6
          z-20
          flex
          h-12
          w-12
          md:h-auto
          md:w-auto
          items-center
          justify-center
          border-2
          border-zinc-700
          bg-zinc-950/90
          md:border-0
          md:bg-transparent
          text-2xl
          md:text-5xl
          text-white
          hover:text-cyan-300
          transition
        "
      >
        ←
      </button>

      {/* Image */}

      <div
        className="relative w-full max-w-7xl h-[70vh] md:h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <Image
          src={images[currentIndex]}
          alt=""
          fill
          className="object-contain rounded-xl"
          priority
        />
      </div>

      {/* Next */}

      <button
        onClick={(e) => {
          e.stopPropagation();
          onNext();
        }}
        aria-label="Next image"
        className="
          absolute
          bottom-16
          right-6
          md:bottom-auto
          md:right-6
          z-20
          flex
          h-12
          w-12
          md:h-auto
          md:w-auto
          items-center
          justify-center
          border-2
          border-zinc-700
          bg-zinc-950/90
          md:border-0
          md:bg-transparent
          text-2xl
          md:text-5xl
          text-white
          hover:text-cyan-300
          transition
        "
      >
        →
      </button>

      {/* Close */}

      <button
        onClick={onClose}
        aria-label="Close lightbox"
        className="
          absolute
          top-4
          right-4
          md:top-6
          md:right-6
          z-20
          flex
          h-11
          w-11
          md:h-auto
          md:w-auto
          items-center
          justify-center
          border-2
          border-zinc-700
          bg-zinc-950/90
          md:border-0
          md:bg-transparent
          text-xl
          md:text-4xl
          text-white
          hover:text-red-400
          transition
        "
      >
        ✕
      </button>

      {/* Counter */}

      <div
        className="
          absolute
          bottom-5
          md:bottom-6
          text-zinc-300
          text-sm
          md:text-lg
        "
      >
        {currentIndex + 1} / {images.length}
      </div>
    </div>
  );
}