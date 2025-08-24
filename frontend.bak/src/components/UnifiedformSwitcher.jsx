import React, { useEffect, useRef, useState, forwardRef, useImperativeHandle } from "react";

const UnifiedFormSwitcher = forwardRef(function UnifiedFormSwitcher({ sections = [], initialIndex = 0 }, ref) {
  const [index, setIndex] = useState(Math.max(0, Math.min(initialIndex, sections.length - 1)));
  const containerRef = useRef(null);

  useImperativeHandle(
    ref,
    () => ({
      setIndex: (i) => setIndex((prev) => {
        const ni = Math.max(0, Math.min(i, sections.length - 1));
        return ni;
      }),
      getIndex: () => index,
    }),
    [sections.length, index]
  );

  useEffect(() => {
    const onKey = (e) => {
      const active = document.activeElement;
      const typing = active && (active.tagName === "INPUT" || active.tagName === "TEXTAREA" || active.isContentEditable);

      if (!typing) {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          setIndex((i) => Math.max(0, i - 1));
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          setIndex((i) => Math.min(sections.length - 1, i + 1));
        } else if (e.key === "Enter") {
          e.preventDefault();
          const el = containerRef.current?.querySelector("input, textarea, select, button");
          if (el) el.focus();
        } else if (e.key === "Escape") {
          containerRef.current?.querySelectorAll("input, textarea").forEach((iEl) => iEl.blur());
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sections.length]);

  const CurrentSection = sections[index]?.Component || (() => null);

  return (
    <div className="w-full">
      <div className="flex gap-2 mb-4">
        {sections.map((s, i) => (
          <button
            key={s.key}
            onClick={() => setIndex(i)}
            className={`px-3 py-1 rounded ${i === index ? "bg-sky-100 text-sky-800" : "bg-white border hover:bg-gray-50"}`}
            aria-pressed={i === index}
            type="button"
          >
            {s.label}
          </button>
        ))}
      </div>

      <div ref={containerRef} className="p-4 bg-white border rounded shadow">
        <CurrentSection />
      </div>
    </div>
  );
});

export default UnifiedFormSwitcher;