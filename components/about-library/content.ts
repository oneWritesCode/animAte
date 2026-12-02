import { allAnimations } from "@/lib/animations";

export const FEATURES = [
  {
    title: "Live previews",
    text: "Every card plays its animation, so you pick with your eyes.",
  },
  {
    title: "CSS, GSAP & Framer Motion",
    text: "Simple effects in pure CSS, bigger ones in your favourite library.",
  },
  {
    title: "Copy or tinker",
    text: "CSS copies in one click. JSX opens in the playground.",
  },
  {
    title: "Sorted by category",
    text: "Entrance, hover, loaders, text, backgrounds and more.",
  },
];

export const STATS = [
  { value: allAnimations.length, label: "Animations" },
  { value: 6, label: "Categories" },
  { value: 3, label: "Flavours" },
];

// `className` places the chip on the stage. The last two are hidden on very small screens,
// where the board needs the room.
export const FLOATING_CHIPS = [
  { label: "GSAP", className: "left-0 top-2 sm:top-6", depth: 14 },
  { label: "Framer Motion", className: "right-0 top-10 sm:top-16", depth: 22 },
  { label: "CSS", className: "bottom-10 left-0 sm:bottom-14 sm:left-2", depth: 18 },
  { label: "Hover", className: "bottom-0 right-2 hidden min-[420px]:block sm:bottom-2 sm:right-8", depth: 12 },
  { label: "Loaders", className: "left-0 top-[46%] hidden min-[420px]:block", depth: 26 },
];
