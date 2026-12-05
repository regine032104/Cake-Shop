import { useRef, useState } from "react";

/**
 * Horizontal carousel. Touch: native swipe with snap. Mouse/trackpad: click-and-drag or wheel.
 */
export default function Rail({ label, children, snap = "mandatory", className = "" }) {
  const track = useRef(null);
  const drag = useRef(null);
  const swallowClick = useRef(false);
  const [dragging, setDragging] = useState(false);

  // Mouse drag-to-scroll. Touch and pen keep the browser's native swipe.
  const onPointerDown = (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    drag.current = { id: e.pointerId, x: e.clientX, left: track.current.scrollLeft, moved: false };
  };
  const onPointerMove = (e) => {
    const d = drag.current;
    const el = track.current;
    if (!d || !el) return;
    const dx = e.clientX - d.x;
    if (!d.moved) {
      if (Math.abs(dx) < 6) return;
      d.moved = true;
      el.setPointerCapture(d.id);
      setDragging(true);
    }
    el.scrollLeft = d.left - dx;
  };
  const endDrag = () => {
    const d = drag.current;
    drag.current = null;
    if (!d?.moved) return;
    swallowClick.current = true; // a drag that ends over a card must not open it
    setTimeout(() => (swallowClick.current = false), 0);
    setDragging(false);
  };

  return (
    <div
      ref={track}
      role="region"
      aria-label={label}
      aria-roledescription="carousel"
      className={`no-scrollbar flex gap-4 overflow-x-auto overscroll-x-contain px-[max(1.1rem,calc((100vw-1320px)/2+2.75rem))] md:gap-6 ${
        dragging ? "cursor-grabbing select-none" : `cursor-grab ${snap === "mandatory" ? "snap-x snap-mandatory" : "snap-x"}`
      } ${className}`}
      style={{ scrollPaddingInline: "max(1.1rem, calc((100vw - 1320px) / 2 + 2.75rem))" }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onLostPointerCapture={endDrag}
      onDragStart={(e) => e.preventDefault()}
      onClickCapture={(e) => {
        if (!swallowClick.current) return;
        e.preventDefault();
        e.stopPropagation();
      }}
    >
      {children}
    </div>
  );
}
