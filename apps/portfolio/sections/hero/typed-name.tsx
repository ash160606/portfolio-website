"use client";

import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useBootSnapshot, useInView } from "../../lib/client-hooks";

/** Time per typed character. */
const CHAR_MS = 110;
/** Pause before the first character. */
const START_MS = 250;

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

/**
 * The hero name, typed out one character at a time the first time it is seen
 * (after the loading screen lifts). Every character is always laid out, just
 * transparent until typed, so the text never reflows. Screen readers get the
 * whole name at once. The server renders it fully typed, so without
 * JavaScript, or with reduced motion, it simply shows.
 */
export function TypedName({
  text,
  id,
  className,
}: {
  text: string;
  id: string;
  className: string;
}) {
  const chars = [...text];
  const [count, setCount] = useState(chars.length);
  const [typing, setTyping] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const inView = useInView(heading);
  const { lifted } = useBootSnapshot();
  const done = useRef(false);

  // Hide the characters before the first paint (the loading screen covers this moment anyway).
  useLayoutEffect(() => {
    if (window.matchMedia(reducedMotionQuery).matches) {
      done.current = true;
      return;
    }
    setCount(0);
  }, []);

  // Start once: the first time the name is on screen after the loading screen lifts.
  const [started, setStarted] = useState(false);
  useEffect(() => {
    if (done.current || !lifted || !inView) return;
    done.current = true;
    setStarted(true);
  }, [lifted, inView]);

  useEffect(() => {
    if (!started) return;
    setTyping(true);
    let typed = 0;
    let timer = window.setTimeout(function next() {
      typed += 1;
      setCount(typed);
      if (typed < chars.length) timer = window.setTimeout(next, CHAR_MS);
      else setTyping(false);
    }, START_MS);
    return () => window.clearTimeout(timer);
  }, [started, chars.length]);

  return (
    <h1 ref={heading} id={id} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {chars.map((char, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: characters repeat; position is their identity.
          <Fragment key={i}>
            {i === count && typing && <Caret />}
            <span className={i < count ? undefined : "opacity-0"}>{char}</span>
          </Fragment>
        ))}
        {count >= chars.length && typing && <Caret />}
      </span>
    </h1>
  );
}

/** A zero-width caret, so it never pushes the text around. */
function Caret() {
  return (
    <span className="relative inline-block w-0 align-baseline">
      <span className="absolute bottom-[0.1em] left-0 h-[0.8em] w-[0.06em] bg-on-image" />
    </span>
  );
}
