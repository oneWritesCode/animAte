// Tweak these
const LABEL = "Hover me";
const HOVER_LABEL = "Let's go!";

export default function TextRollButton() {
  return (
    <div className="grid h-[150px] w-60 place-items-center">
      <button
        type="button"
        className="group rounded-full bg-zinc-900 px-8 py-3.5 text-sm font-semibold text-white outline-none focus-visible:ring-2 focus-visible:ring-[#E8534A] focus-visible:ring-offset-2"
      >
        {/* A window exactly one line tall. Hovering rolls the second line into view. */}
        <span className="block h-5 overflow-hidden leading-5">
          <span className="flex flex-col transition-transform duration-300 ease-out group-hover:-translate-y-5 motion-reduce:transition-none">
            <span className="h-5">{LABEL}</span>
            <span aria-hidden="true" className="h-5 text-[#F5A67A]">
              {HOVER_LABEL}
            </span>
          </span>
        </span>
      </button>
    </div>
  );
}
