import { useRef } from "react";

type Props = {
  onChange: (dx: number, dy: number) => void;
};

export function MobileJoystick({ onChange }: Props) {
  const origin = useRef<{ x: number; y: number } | null>(null);
  const knob = useRef<HTMLDivElement>(null);

  const update = (clientX: number, clientY: number, base: DOMRect) => {
    if (!origin.current) return;
    const dx = clientX - origin.current.x;
    const dy = clientY - origin.current.y;
    const max = base.width * 0.32;
    const mag = Math.hypot(dx, dy) || 1;
    const clamped = Math.min(max, mag);
    const nx = (dx / mag) * clamped;
    const ny = (dy / mag) * clamped;
    if (knob.current) {
      knob.current.style.transform = `translate(${nx}px, ${ny}px)`;
    }
    onChange(nx / max, ny / max);
  };

  return (
    <div
      className="joystick"
      onPointerDown={(event) => {
        const base = event.currentTarget.getBoundingClientRect();
        origin.current = { x: event.clientX, y: event.clientY };
        event.currentTarget.setPointerCapture(event.pointerId);
        update(event.clientX, event.clientY, base);
      }}
      onPointerMove={(event) => {
        if (!origin.current) return;
        update(event.clientX, event.clientY, event.currentTarget.getBoundingClientRect());
      }}
      onPointerUp={() => {
        origin.current = null;
        if (knob.current) knob.current.style.transform = "translate(0px, 0px)";
        onChange(0, 0);
      }}
      onPointerCancel={() => {
        origin.current = null;
        if (knob.current) knob.current.style.transform = "translate(0px, 0px)";
        onChange(0, 0);
      }}
    >
      <div ref={knob} className="joystick-knob" />
    </div>
  );
}
