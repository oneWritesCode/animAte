// Tweak these
const LABEL = "Get started";

export default function ArrowSlideButton() {
  return (
    <div className="grid h-[150px] w-60 place-items-center">
      <button
        type="button"
        className="group inline-flex items-center rounded-full bg-[#E8534A] px-7 py-3.5 text-sm font-semibold text-white transition-shadow duration-300 hover:shadow-lg hover:shadow-[#E8534A]/40 outline-none focus-visible:ring-2 focus-visible:ring-[#E8534A] focus-visible:ring-offset-2"
      >
        {LABEL}
        {/* Starts with no width, then opens up and fades in on hover. */}
        <span
          aria-hidden="true"
          className="ml-0 w-0 overflow-hidden opacity-0 transition-all duration-300 group-hover:ml-2 group-hover:w-4 group-hover:opacity-100 motion-reduce:transition-none"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </span>
      </button>
    </div>
  );
}
