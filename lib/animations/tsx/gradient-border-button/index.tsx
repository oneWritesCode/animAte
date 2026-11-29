// Tweak these
const LABEL = "Glow border";

export default function GradientBorderButton() {
  return (
    <div className="grid h-[150px] w-60 place-items-center">
      <button
        type="button"
        className="group relative overflow-hidden rounded-full bg-zinc-300 p-[2px] outline-none focus-visible:ring-2 focus-visible:ring-[#E8534A] focus-visible:ring-offset-2"
      >
        {/* A big square with a colourful cone. It spins behind the button, so only the 2px edge shows. */}
        <span
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 aspect-square w-[200%] -translate-x-1/2 -translate-y-1/2 bg-[conic-gradient(from_0deg,#F5A67A,#ee4ca8,#8B7CF6,#F5A67A)] opacity-0 transition-opacity duration-300 group-hover:animate-[spin_2s_linear_infinite] group-hover:opacity-100 motion-reduce:animate-none"
        />
        <span className="relative block rounded-full bg-zinc-900 px-8 py-3.5 text-sm font-semibold text-white">
          {LABEL}
        </span>
      </button>
    </div>
  );
}
