// Tweak these
const LABEL = "Press me";

export default function Press3dButton() {
  return (
    <div className="grid h-[150px] w-60 place-items-center">
      <button
        type="button"
        className="rounded-xl bg-[#E8534A] px-8 py-3.5 text-sm font-bold text-white shadow-[0_6px_0_0_#b8342d] transition-all duration-150 hover:-translate-y-0.5 hover:shadow-[0_8px_0_0_#b8342d] active:translate-y-1.5 active:shadow-[0_0_0_0_#b8342d] motion-reduce:transition-none outline-none focus-visible:ring-2 focus-visible:ring-[#E8534A] focus-visible:ring-offset-2"
      >
        {LABEL}
      </button>
    </div>
  );
}
