import { useRef, useState } from "react";
import { Crosshair, Zap, Eye } from "lucide-react";

interface MobileControlsProps {
  onJoystickChange: (x: number, y: number) => void;
  onFireChange: (held: boolean) => void;
  onDashPress: () => void;
  dashReadyRatio: number;
  canInspect: boolean;
  onInspect: () => void;
}

export function MobileControls({
  onJoystickChange,
  onFireChange,
  onDashPress,
  dashReadyRatio,
  canInspect,
  onInspect,
}: MobileControlsProps) {
  const padRef = useRef<HTMLDivElement>(null);
  const pointerIdRef = useRef<number | null>(null);
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });
  const [isFiring, setIsFiring] = useState(false);

  const maxRadius = 34;

  const updateStick = (clientX: number, clientY: number) => {
    const el = padRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxRadius) {
      dx = (dx / dist) * maxRadius;
      dy = (dy / dist) * maxRadius;
    }
    setKnobOffset({ x: dx, y: dy });
    // Small deadzone for crisp neutral stop
    const nx = Math.abs(dx) < 5 ? 0 : dx / maxRadius;
    const ny = Math.abs(dy) < 5 ? 0 : dy / maxRadius;
    onJoystickChange(nx, ny);
  };

  const resetStick = () => {
    pointerIdRef.current = null;
    setKnobOffset({ x: 0, y: 0 });
    onJoystickChange(0, 0);
  };

  const dashReady = dashReadyRatio >= 0.99;

  return (
    <div
      className="lg:hidden pointer-events-none fixed inset-x-0 bottom-0 z-30 flex items-end justify-between px-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
      aria-label="Touch game controls"
    >
      {/* Left: Ergonomic Virtual Pixel Joystick */}
      <div
        ref={padRef}
        role="group"
        aria-label="Movement joystick"
        onPointerDown={(e) => {
          e.preventDefault();
          e.stopPropagation();
          pointerIdRef.current = e.pointerId;
          e.currentTarget.setPointerCapture(e.pointerId);
          updateStick(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (pointerIdRef.current !== e.pointerId) return;
          e.preventDefault();
          updateStick(e.clientX, e.clientY);
        }}
        onPointerUp={(e) => {
          if (pointerIdRef.current !== e.pointerId) return;
          resetStick();
        }}
        onPointerCancel={resetStick}
        className="pointer-events-auto relative w-28 h-28 bg-[#120c24]/65 border-4 border-[#4deeea]/80 flex items-center justify-center touch-none shadow-[4px_4px_0_0_rgba(7,4,17,0.85)]"
      >
        {/* Subtle cardinal crosshairs */}
        <div className="pointer-events-none absolute inset-x-10 inset-y-2 border-x border-[#4deeea]/20" />
        <div className="pointer-events-none absolute inset-y-10 inset-x-2 border-y border-[#4deeea]/20" />

        {/* Snappy thumb knob */}
        <div
          className="pointer-events-none w-12 h-12 bg-[#4deeea] border-2 border-[#fff8e7] shadow-[inset_-3px_-3px_0_0_#1e7b85,inset_3px_3px_0_0_rgba(255,255,255,0.45),0_3px_0_0_#070411]"
          style={{
            transform: `translate(${Math.round(knobOffset.x)}px, ${Math.round(knobOffset.y)}px)`,
          }}
        />
      </div>

      {/* Right: Chunky Thumb Action Buttons (FIRE, DASH, contextual INSPECT) */}
      <div className="pointer-events-auto flex flex-col items-end gap-2.5">
        {canInspect && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onInspect();
            }}
            aria-label="Inspect nearby planet"
            className="pixel-btn flex items-center gap-1.5 px-3.5 py-2 bg-[#ffd166] border-2 border-[#fff8e7] text-[#070411] text-xs font-bold tracking-wider"
          >
            <Eye className="w-4 h-4 stroke-[2.5]" />
            SCAN
          </button>
        )}

        <div className="flex items-end gap-3">
          {/* Dash button with vertical pixel cooldown bar */}
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onDashPress();
            }}
            aria-label="Dash boost"
            className={`pixel-btn relative w-14 h-14 flex flex-col items-center justify-center border-2 overflow-hidden touch-none ${
              dashReady
                ? "bg-[#5ce6a0] border-[#fff8e7] text-[#070411]"
                : "bg-[#221a38] border-[#6f698a] text-[#b4b2cc]"
            }`}
          >
            {!dashReady && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 bg-[#5ce6a0]/35"
                style={{ height: `${Math.round(dashReadyRatio * 100)}%` }}
              />
            )}
            <Zap className="w-5 h-5 stroke-[2.5] relative z-10" />
            <span className="text-[8px] font-bold leading-none mt-0.5 relative z-10">DASH</span>
          </button>

          {/* Big primary FIRE button (hold for auto-fire + auto-aim!) */}
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
              e.currentTarget.setPointerCapture(e.pointerId);
              setIsFiring(true);
              onFireChange(true);
            }}
            onPointerUp={() => {
              setIsFiring(false);
              onFireChange(false);
            }}
            onPointerCancel={() => {
              setIsFiring(false);
              onFireChange(false);
            }}
            aria-label="Fire laser"
            className={`pixel-btn w-20 h-20 flex flex-col items-center justify-center border-3 border-[#fff8e7] text-[#fff8e7] touch-none ${
              isFiring ? "bg-[#ffd166] text-[#070411] translate-y-[2px]" : "bg-[#ff5d73]"
            }`}
          >
            <Crosshair className="w-7 h-7 stroke-[2.5]" />
            <span className="text-[10px] font-bold tracking-wider mt-0.5">FIRE</span>
          </button>
        </div>
      </div>
    </div>
  );
}
