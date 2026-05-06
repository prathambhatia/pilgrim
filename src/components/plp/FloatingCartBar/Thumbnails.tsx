"use client";

import { type CSSProperties } from "react";
import Image from "next/image";

import {
  type AnimatedCartEntry,
  FLOATING_CART_ENTRY_IN_ANIMATION_MS,
  FLOATING_CART_ENTRY_OUT_ANIMATION_MS,
} from "./useFloatingCartEntries";

const ENTRY_DROP_FROM_PX = 220;
const THUMBNAIL_SIZE_PX = 40;
const THUMBNAIL_STEP_PX = 24;
const SLOT_SHIFT_ANIMATION_MS = 360;

const IN_TRANSITION = `transform ${FLOATING_CART_ENTRY_IN_ANIMATION_MS}ms cubic-bezier(0.22, 0.84, 0.3, 1), opacity ${FLOATING_CART_ENTRY_IN_ANIMATION_MS}ms ease-out, filter ${FLOATING_CART_ENTRY_IN_ANIMATION_MS}ms ease-out`;
const OUT_TRANSITION = `transform ${FLOATING_CART_ENTRY_OUT_ANIMATION_MS}ms ease-in, opacity ${FLOATING_CART_ENTRY_OUT_ANIMATION_MS}ms ease-in, filter ${FLOATING_CART_ENTRY_OUT_ANIMATION_MS}ms ease-in`;

const getThumbnailStyle = (phase: AnimatedCartEntry["phase"]): CSSProperties => {
  if (phase === "entering") {
    return {
      opacity: 0,
      filter: "blur(0px)",
      transform: `translateY(-${ENTRY_DROP_FROM_PX}px) scale(0.72) rotate(-8deg)`,
      transition: IN_TRANSITION,
    };
  }
  if (phase === "exiting") {
    return {
      opacity: 0,
      filter: "blur(4px)",
      transform: "translateY(8px) scale(0.5) rotate(0deg)",
      transition: OUT_TRANSITION,
    };
  }
  return {
    opacity: 1,
    filter: "blur(0px)",
    transform: "translateY(0px) scale(1) rotate(0deg)",
    transition: IN_TRANSITION,
  };
};

const getImageStyle = (phase: AnimatedCartEntry["phase"]): CSSProperties => {
  if (phase === "entering") {
    return {
      filter: "brightness(1.1) saturate(1.25)",
      transition: `filter ${FLOATING_CART_ENTRY_IN_ANIMATION_MS}ms ease-out`,
    };
  }
  if (phase === "exiting") {
    return {
      filter: "brightness(0.9) saturate(0.9)",
      transition: `filter ${FLOATING_CART_ENTRY_OUT_ANIMATION_MS}ms ease-in`,
    };
  }
  return {
    filter: "brightness(1) saturate(1)",
    transition: `filter ${FLOATING_CART_ENTRY_IN_ANIMATION_MS}ms ease-out`,
  };
};

export const FloatingCartBarThumbnails = ({ entries }: { entries: AnimatedCartEntry[] }) => {
  const thumbnailTrackWidth =
    THUMBNAIL_SIZE_PX + Math.max(0, entries.length - 1) * THUMBNAIL_STEP_PX;

  return (
    <div className="relative h-10 shrink-0 pr-4" style={{ width: thumbnailTrackWidth }}>
      {entries.map((item, index) => (
        <div
          key={item.id}
          className="absolute top-0"
          style={{
            left: index * THUMBNAIL_STEP_PX,
            zIndex: index + 1,
            transition: `left ${SLOT_SHIFT_ANIMATION_MS}ms ease-out`,
          }}
        >
          <div
            style={getThumbnailStyle(item.phase)}
            className="relative size-10 shrink-0 motion-reduce:transition-none"
          >
            <div className="size-10 overflow-hidden rounded-full border border-white/50 bg-linear-to-br from-white via-teal-50 to-teal-100 shadow-[0_6px_12px_rgba(30,31,36,0.2)]">
              <Image
                src={item.image}
                alt=""
                width={40}
                height={40}
                sizes="40px"
                quality={55}
                style={getImageStyle(item.phase)}
                className="size-full object-cover motion-reduce:transition-none"
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
