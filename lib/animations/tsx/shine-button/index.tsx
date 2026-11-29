// Tweak these
const LABEL = "Shine on me";

export default function ShineButton() {
  return (
    <div className="grid h-[150px] w-60 place-items-center">
      <button
        type="button"
        className="group relative overflow-hidden rounded-full bg-zinc-900 px-8 py-3.5 text-sm font-semibold text-white outline-none focus-visible:ring-2 focus-visible:ring-[#E8534A] focus-visible:ring-offset-2"
      >
        <span className="relative z-10">{LABEL}</span>
        {/* The glossy streak. It has no transition at rest, so it snaps back instantly when you leave. */}
        <span
          aria-hidden="true"
          className="absolute inset-y-0 -left-1/2 w-1/2 -skew-x-[20deg] bg-gradient-to-r from-transparent via-white/50 to-transparent group-hover:translate-x-[400%] group-hover:transition-transform group-hover:duration-700 group-hover:ease-in-out motion-reduce:hidden"
        />
      </button>
    </div>
  );
}
