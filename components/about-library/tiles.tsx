import type { ReactNode } from "react";
import type { Tone } from "./Tile";
import { MiniOrbit, MiniTypewriter } from "./MiniGsap";
import { MiniBars, MiniDots, MiniHeart, MiniProgress, MiniRipple, MiniToggle } from "./MiniMotion";
import { CounterTile } from "./CounterTile";

/** What goes on the board, in reading order (3 x 3). */
export const TILES: { tone: Tone; content: ReactNode; shrinkContent?: boolean }[] = [
  { tone: "light", content: <MiniOrbit /> },
  { tone: "coral", content: <MiniBars /> },
  { tone: "light", content: <MiniToggle /> },
  { tone: "light", content: <MiniDots /> },
  { tone: "none", content: <CounterTile />, shrinkContent: false },
  { tone: "light", content: <MiniRipple /> },
  { tone: "light", content: <MiniProgress /> },
  { tone: "coral", content: <MiniHeart /> },
  { tone: "light", content: <MiniTypewriter /> },
];
