import React, { useEffect, useRef, useState, forwardRef, useImperativeHandle } from "react";

const UnifiedSearchSwitcher = forwardRef(function UnifiedSearchSwitcher({ sections = [], initialIndex = 0 }, ref) {
  const [index, setIndex] = useState(Math.max(0, Math.min(initialIndex, sections.length - 1)));
  const containerRef = useRef(null);

  useImperativeHandle(ref, () => ({
    setIndex: (i) => setIndex((prev) => {
      const ni = Math.max(0, Math.min(i, sections.length - 1));
      return ni;
    }),
    getIndex: () => index,
  }), [sections.length, index]);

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

  const Current = sections[index]?.Component || (() => null);

  return (
    <div className="w-full">
      <div className="flex items-center gap-4 mb-4">
        <h2 className="text-xl font-bold text-blue-600 whitespace-nowrap">Gestión Juveniles</h2>
        <div className="flex gap-2">
          {sections.map((s, i) => (
            <button
              key={s.key}
              onClick={() => setIndex(i)}
              className={`px-3 py-1 rounded font-semibold border transition-colors duration-200 ${i === index ? "bg-blue-900 text-white" : "bg-white text-blue-900 border-blue-900 hover:bg-blue-100"}`}
              aria-pressed={i === index}
              type="button"
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div ref={containerRef} className="p-4 bg-white border rounded shadow">
        <Current />
      </div>
    </div>
  );
});

export default UnifiedSearchSwitcher;