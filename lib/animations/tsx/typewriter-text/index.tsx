"use client";

import { useEffect, useState } from "react";
import "./typewriter-text.css";

const WORDS = ["websites.", "buttons.", "loaders.", "anything."];
const TYPE_MS = 90;
const DELETE_MS = 45;
const HOLD_MS = 1400;

export default function TypewriterText({ words = WORDS }: { words?: string[] }) {
  const [wordIndex, setWordIndex] = useState(0);
  const [length, setLength] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const current = words[wordIndex % words.length];
    const done = !deleting && length === current.length;
    const empty = deleting && length === 0;

    const timer = window.setTimeout(
      () => {
        if (done) return setDeleting(true);
        if (empty) {
          setDeleting(false);
          return setWordIndex((index) => index + 1);
        }
        setLength((value) => value + (deleting ? -1 : 1));
      },
      done ? HOLD_MS : deleting ? DELETE_MS : TYPE_MS,
    );
    return () => window.clearTimeout(timer);
  }, [words, wordIndex, length, deleting]);

  const current = words[wordIndex % words.length];

  return (
    <p className="typewriter-text" aria-label={`Animate ${current}`}>
      <span aria-hidden="true">Animate </span>
      <span aria-hidden="true" className="typewriter-text__word">
        {current.slice(0, length)}
      </span>
      <span aria-hidden="true" className="typewriter-text__cursor" />
    </p>
  );
}
