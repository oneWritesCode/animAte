// Tweak these
const LABEL = "Fill me up";

export default function FillWipeButton() {
  return (
    <div className="grid h-[150px] w-60 place-items-center">
      <button
        type="button"
        className="group relative overflow-hidden rounded-full border-2 border-[#E8534A] px-8 py-3 text-sm font-semibold text-[#E8534A] transition-colors duration-300 hover:text-white outline-none focus-visible:ring-2 focus-visible:ring-[#E8534A] focus-visible:ring-offset-2"
      >
        <span className="relative z-10">{LABEL}</span>
        {/* The colour rises from the bottom. Its curved top flattens as it fills, like liquid. */}
        <span
          aria-hidden="true"
          className="absolute inset-0 origin-bottom scale-y-0 rounded-t-[50%] bg-[#E8534A] transition-[transform,border-radius] duration-300 ease-out group-hover:scale-y-100 group-hover:rounded-t-none motion-reduce:transition-none"
        />
      </button>
    </div>
  );
}
