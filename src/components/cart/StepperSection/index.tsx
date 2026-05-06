"use client";

import "./stepper.css";

import { useEffect, useRef, useState } from "react";
import { DISCOUNT_TIERS, FINAL_MESSAGE, type DiscountTier } from "@/lib/discount";

const FILL_DURATION = 1000;

interface Props {
  subtotal: number;
  isOpen?: boolean;
  steppers?: DiscountTier[];
  finalMessage?: string;
}

export function StepperSection({
  subtotal,
  isOpen,
  steppers = DISCOUNT_TIERS,
  finalMessage = FINAL_MESSAGE,
}: Props) {
  const cartTotal = Number(subtotal);
  const [isInitialAnimation, setIsInitialAnimation] = useState(false);
  const [animationKey, setAnimationKey] = useState(0);
  const [showAnimations, setShowAnimations] = useState(false);
  const prevCompletedRef = useRef<Set<number>>(new Set());
  const [newlyCompleted, setNewlyCompleted] = useState<Set<number>>(new Set());

  const numSteppers = steppers.length;

  // Compute fractional fill position from cartTotal across all milestones
  const getVisualProgress = () => {
    if (numSteppers === 0) return 0;
    for (let i = 0; i < numSteppers; i++) {
      const segStart = i === 0 ? 0 : steppers[i - 1].price;
      const segEnd = steppers[i].price;
      const milestonePos = ((i + 1) / (numSteppers + 1)) * 100;
      const prevMilestonePos = i === 0 ? 0 : (i / (numSteppers + 1)) * 100;
      if (cartTotal < segEnd) {
        const segProgress = (cartTotal - segStart) / (segEnd - segStart);
        return prevMilestonePos + segProgress * (milestonePos - prevMilestonePos);
      }
    }
    return (numSteppers / (numSteppers + 1)) * 100;
  };

  const targetProgress = getVisualProgress();

  // Replay the fill + milestone-pop animations every time the drawer opens
  useEffect(() => {
    if (!isOpen) return;
    prevCompletedRef.current = new Set();

    queueMicrotask(() => {
      setShowAnimations(false);
      setIsInitialAnimation(true);
      setAnimationKey((k) => k + 1);
    });

    const t = setTimeout(() => {
      setShowAnimations(true);
      setTimeout(() => {
        setIsInitialAnimation(false);
        const completed = new Set<number>();
        steppers.forEach((tier, i) => {
          if (cartTotal >= tier.price) completed.add(i);
        });
        prevCompletedRef.current = completed;
      }, FILL_DURATION + 500);
    }, 100);

    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  // Detect milestones that were just unlocked (after initial open) → pop them
  useEffect(() => {
    if (isInitialAnimation) return;
    const current = new Set<number>();
    steppers.forEach((tier, i) => {
      if (cartTotal >= tier.price) current.add(i);
    });
    const newOnes = new Set<number>();
    current.forEach((i) => {
      if (!prevCompletedRef.current.has(i)) newOnes.add(i);
    });
    if (newOnes.size > 0) {
      queueMicrotask(() => setNewlyCompleted(newOnes));
      setTimeout(() => setNewlyCompleted(new Set()), 500);
    }
    prevCompletedRef.current = current;
  }, [cartTotal, steppers, isInitialAnimation]);

  if (numSteppers === 0) return null;

  const currentTierIndex = steppers.findIndex((t) => cartTotal < t.price);
  const nextTier = currentTierIndex === -1 ? null : steppers[currentTierIndex];
  const remainingAmount = nextTier ? nextTier.price - cartTotal : 0;

  const message =
    currentTierIndex === -1 || !nextTier
      ? finalMessage
      : nextTier.before_message.replace("${amount}", `₹${remainingAmount}`);

  const getInitialAnimationDelay = (index: number) => {
    const milestonePos = ((index + 1) / (numSteppers + 1)) * 100;
    if (targetProgress < milestonePos) return -1;
    return (milestonePos / targetProgress) * FILL_DURATION;
  };

  return (
    <div className="flex flex-col items-center gap-4 bg-white py-6 px-4">
      <p className="text-center text-[11px] font-bold uppercase tracking-[0.5px] text-[#009FAD]">
        {message}
      </p>

      <div className="flex w-full flex-col gap-2">
        {/* Track + milestones */}
        <div className="relative flex w-full items-center">
          {/* Empty track */}
          <div className="pointer-events-none absolute inset-y-0 right-0 left-0 flex items-center">
            <div
              className="h-px bg-slate-200"
              style={{ width: `${(numSteppers / (numSteppers + 1)) * 100}%` }}
            />
          </div>

          {/* Animated fill */}
          <div className="pointer-events-none absolute inset-y-0 right-0 left-0 flex items-center">
            <div
              key={`fill-${animationKey}`}
              className="h-px bg-[#00726C]"
              style={{
                width: showAnimations ? `${targetProgress}%` : "0%",
                transition: showAnimations
                  ? `width ${isInitialAnimation ? FILL_DURATION : 300}ms cubic-bezier(0.25, 0.46, 0.45, 0.94)`
                  : "none",
              }}
            />
          </div>

          {steppers.map((tier, index) => {
            const isCompleted = cartTotal >= tier.price;
            const isNewlyCompleted = newlyCompleted.has(index);
            const delay = getInitialAnimationDelay(index);
            const shouldAnimateInitial =
              showAnimations && isInitialAnimation && isCompleted && delay >= 0;

            return (
              <div key={index} className="contents">
                <div className="flex-1" />

                <div className="relative z-10 shrink-0">
                  <div
                    key={`milestone-${animationKey}-${index}`}
                    className={`flex h-7 w-7 items-center justify-center rounded-full border ${
                      isCompleted
                        ? "border-[#00726C] bg-[#00726C]"
                        : "border-slate-300 bg-white"
                    }`}
                    style={{
                      animation: shouldAnimateInitial
                        ? `stepper-milestone-pop 400ms cubic-bezier(0.175, 0.885, 0.32, 1.275) ${delay}ms`
                        : isNewlyCompleted
                          ? "stepper-milestone-pop 400ms cubic-bezier(0.175, 0.885, 0.32, 1.275)"
                          : "none",
                    }}
                  >
                    <GiftIcon filled={isCompleted} />
                  </div>

                  {isCompleted && (
                    <div
                      key={`badge-${animationKey}-${index}`}
                      className="absolute -right-1.5 -top-[7px] flex h-4 w-4 items-center justify-center rounded-full bg-[#009FAD] p-0.5"
                      style={{
                        animation: shouldAnimateInitial
                          ? `stepper-badge-pop 300ms cubic-bezier(0.175, 0.885, 0.32, 1.275) ${delay + 100}ms both`
                          : isNewlyCompleted
                            ? "stepper-badge-pop 300ms cubic-bezier(0.175, 0.885, 0.32, 1.275) both"
                            : "none",
                      }}
                    >
                      <CheckIcon />
                    </div>
                  )}

                  {(shouldAnimateInitial || isNewlyCompleted) && (
                    <div
                      key={`ring-${animationKey}-${index}-${isNewlyCompleted ? "new" : "init"}`}
                      className="absolute inset-0 rounded-full border-2 border-[#00726C]"
                      style={{
                        animation: shouldAnimateInitial
                          ? `stepper-ring-pulse 500ms ease-out ${delay}ms forwards`
                          : "stepper-ring-pulse 500ms ease-out forwards",
                      }}
                    />
                  )}
                </div>
              </div>
            );
          })}

          <div className="flex-1" />
        </div>

        {/* Labels */}
        <div className="flex w-full items-center">
          {steppers.map((tier, index) => {
            const isCompleted = cartTotal >= tier.price;
            return (
              <div key={`label-${index}`} className="contents">
                <div className="flex-1" />
                <div className="flex w-7 flex-col items-center gap-1 text-center uppercase">
                  <p className="h-4 w-25 text-center text-[11px] leading-4 font-bold text-slate-900">
                    {tier.title.split(" on ")[0]}
                  </p>
                  <p
                    className={`line-clamp-2 h-7 w-25 text-center text-[10px] leading-3.5 font-medium ${
                      isCompleted ? "text-slate-900" : "text-slate-500"
                    }`}
                  >
                    on ₹{tier.price}+
                  </p>
                </div>
              </div>
            );
          })}
          <div className="flex-1" />
        </div>
      </div>
    </div>
  );
}

function GiftIcon({ filled }: { filled: boolean }) {
  const stroke = filled ? "white" : "#94a3b8";
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 12 20 22 4 22 4 12" />
      <rect x="2" y="7" width="20" height="5" />
      <line x1="12" y1="22" x2="12" y2="7" />
      <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
      <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}
