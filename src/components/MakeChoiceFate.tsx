import { useEffect, useRef, useState } from "react";
import ProjectMediaButton from "./ProjectMediaButton";
import { saveCanvasPng } from "./saveCanvasPng";

type Glyph =
  | { id: number; kind: "letter"; char: string; h: number; style: React.CSSProperties }
  | { id: number; kind: "space"; style: React.CSSProperties }
  | { id: number; kind: "newline"; style: React.CSSProperties };

const MIN_H = 15;
const MAX_H = 80;

const IMG_BASE = "/media/make-choice-fate/alphabet/";

function chaosStyle(kind: "letter" | "space" | "newline"): React.CSSProperties {
  if (kind === "newline") {
    return { marginTop: `${(Math.random() - 0.5) * 6}px` };
  }
  const rot = (Math.random() - 0.5) * 88;
  const sc = kind === "letter" ? 0.52 + Math.random() * 1.05 : 1;
  const ml = (Math.random() - 0.5) * 14 - (kind === "letter" ? 1 : 0);
  const mt = (Math.random() - 0.5) * 12;
  const z = 1 + Math.floor(Math.random() * 220);

  const base: React.CSSProperties = {
    position: "relative",
    zIndex: z,
    marginLeft: `${ml}px`,
    marginTop: `${mt}px`,
  };

  if (kind === "space") {
    return {
      ...base,
      marginRight: `${(Math.random() - 0.5) * 6}px`,
      transform: `translateY(${(Math.random() - 0.5) * 8}px) rotate(${(Math.random() - 0.5) * 18}deg)`,
      transformOrigin: "50% 50%",
    };
  }

  return {
    ...base,
    transform: `rotate(${rot}deg) scale(${sc})`,
    transformOrigin: "50% 88%",
  };
}

export default function MakeChoiceFate() {
  const [glyphs, setGlyphs] = useState<Glyph[]>([]);
  const [focused, setFocused] = useState(false);
  const [loadedLetters, setLoadedLetters] = useState<Set<string>>(() => new Set());
  const idRef = useRef(0);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const previousText = useRef("");
  const canExport = glyphs.some((glyph) => glyph.kind === "letter")
    && glyphs.every((glyph) => glyph.kind !== "letter" || loadedLetters.has(glyph.char));

  useEffect(() => {
    const viewport = window.visualViewport;
    const input = inputRef.current;
    const nav = document.querySelector<HTMLElement>(".site-nav");
    if (!viewport || !input || !nav || !window.matchMedia("(any-pointer: coarse)").matches) return;

    let restingHeight = viewport.height;
    let screenCenter = restingHeight / 2;
    let navHalfHeight = nav.offsetHeight / 2;
    let frame = 0;
    let previousY: number | undefined;

    const resetNav = () => {
      if (previousY === undefined) return;
      nav.removeAttribute("data-mcf-keyboard");
      nav.style.removeProperty("--mcf-nav-document-y");
      previousY = undefined;
    };

    const trackViewport = () => {
      frame = 0;
      const editing = document.activeElement === input;
      const keyboardOpen = Math.abs(viewport.scale - 1) < 0.01
        && restingHeight - viewport.height > 100;

      if (keyboardOpen && (editing || previousY !== undefined)) {
        // Anchor in document coordinates. WebKit can move its fixed layer
        // separately from the visible viewport during a keyboard scroll.
        const visibleCenter = Math.min(screenCenter, viewport.height - navHalfHeight - 8);
        const documentY = viewport.pageTop + visibleCenter;
        if (documentY !== previousY) {
          nav.style.setProperty("--mcf-nav-document-y", `${documentY}px`);
          nav.setAttribute("data-mcf-keyboard", "");
          previousY = documentY;
        }
      } else {
        resetNav();
        if (!editing && viewport.scale === 1) restingHeight = viewport.height;
      }

      if (editing || previousY !== undefined) frame = requestAnimationFrame(trackViewport);
    };

    const startTracking = () => {
      if (frame) return;
      screenCenter = restingHeight / 2;
      navHalfHeight = nav.offsetHeight / 2;
      frame = requestAnimationFrame(trackViewport);
    };
    input.addEventListener("focus", startTracking);
    viewport.addEventListener("resize", startTracking);
    return () => {
      cancelAnimationFrame(frame);
      input.removeEventListener("focus", startTracking);
      viewport.removeEventListener("resize", startTracking);
      resetNav();
    };
  }, []);

  const updateComposition = (input: string) => {
    const next = input.toLowerCase().replace(/[^a-z \n]/g, "");
    const previous = previousText.current;
    if (next === previous) return;
    previousText.current = next;

    let start = 0;
    while (start < next.length && next[start] === previous[start]) start++;
    let end = 0;
    while (end < Math.min(previous.length, next.length) - start &&
           next[next.length - 1 - end] === previous[previous.length - 1 - end]) end++;

    const added = Array.from(next.slice(start, next.length - end), (char): Glyph => {
      const id = ++idRef.current;
      if (char === "\n") return { id, kind: "newline", style: chaosStyle("newline") };
      if (char === " ") {
        return {
          id,
          kind: "space",
          style: { ...chaosStyle("space"), width: `${2 + Math.random() * 16}px` },
        };
      }
      return { id, kind: "letter", char, h: MIN_H + Math.random() * (MAX_H - MIN_H), style: chaosStyle("letter") };
    });
    setGlyphs((current) => [
      ...current.slice(0, start),
      ...added,
      ...current.slice(previous.length - end),
    ]);
  };

  const handleExport = () => {
    const composition = canvasRef.current;
    if (!composition || !canExport) return;

    const output = document.createElement("canvas");
    output.width = composition.clientWidth * 2;
    output.height = composition.clientHeight * 2;
    const context = output.getContext("2d");
    if (!context || !output.width || !output.height) return;
    context.scale(2, 2);

    // Drawing the loaded images in the tap handler preserves iOS share activation.
    const letters = Array.from(composition.querySelectorAll<HTMLElement>(".mcf-letter"), (element) => ({
      element,
      style: window.getComputedStyle(element),
    })).sort((first, second) => Number(first.style.zIndex) - Number(second.style.zIndex));
    for (const { element, style } of letters) {
      const image = element.querySelector("img");
      if (!image?.complete || !image.naturalWidth) continue;
      const [originX, originY] = style.transformOrigin.split(" ").map(parseFloat);
      const transform = new DOMMatrixReadOnly(style.transform);
      context.save();
      context.translate(element.offsetLeft + originX, element.offsetTop + originY);
      context.transform(transform.a, transform.b, transform.c, transform.d, transform.e, transform.f);
      context.drawImage(image, -originX, -originY, parseFloat(style.width), parseFloat(style.height));
      context.restore();
    }
    saveCanvasPng(output, "make-choice-fate.png");
  };

  const markLetterLoaded = (letter: string) => {
    setLoadedLetters((current) => {
      if (current.has(letter)) return current;
      return new Set(current).add(letter);
    });
  };

  return (
    <div className="mcf" onClick={() => inputRef.current?.focus({ preventScroll: true })}>
      <textarea
        ref={inputRef}
        className="mcf-input"
        aria-label="Type to create a composition"
        autoCapitalize="none"
        autoCorrect="off"
        autoComplete="off"
        spellCheck={false}
        onChange={(event) => updateComposition(event.currentTarget.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      />
      <div className="mcf-canvas" ref={canvasRef} aria-hidden="true">
        {glyphs.map((g) => {
          if (g.kind === "newline") {
            return <div key={g.id} className="mcf-newline" style={g.style} />;
          }
          if (g.kind === "space") {
            return <span key={g.id} className="mcf-space" style={g.style} />;
          }
          return (
            <span key={g.id} className="mcf-letter" style={{ ...g.style, height: `${g.h}px` }}>
              <img
                src={`${IMG_BASE}${g.char}.webp`}
                alt={g.char}
                style={{ height: `${g.h}px` }}
                draggable={false}
                onLoad={() => markLetterLoaded(g.char)}
              />
            </span>
          );
        })}

        {/* Caret */}
        <span className={`mcf-caret${focused ? "" : " mcf-caret--idle"}`} />

        {/* Hint */}
        {glyphs.length === 0 && (
          <span className="mcf-hint">type here</span>
        )}
      </div>

      {/* Download button */}
      <ProjectMediaButton
        icon="download"
        aria-label="Save as PNG"
        title={canExport ? "Save as PNG" : "Type a letter to save a PNG"}
        disabled={!canExport}
        onPointerDown={(event) => {
          if (focused) event.preventDefault();
        }}
        onClick={(e) => {
          e.stopPropagation();
          handleExport();
        }}
      />
    </div>
  );
}
