import { Cog6ToothIcon } from "@heroicons/react/24/outline";

type FieldProps = { id: string; label: string } & React.ComponentProps<"input">;

export const Field: React.FC<FieldProps> = ({ id, label, ...props }) => (
  <div className="rounded border border-zinc-600 bg-black/30 px-3 py-2 text-left duration-150 focus-within:border-zinc-100/80 hover:border-zinc-400">
    <label htmlFor={id} className="block text-xs font-medium text-zinc-300">
      {label}
    </label>
    <input
      id={id}
      type="text"
      autoComplete="off"
      autoCapitalize="none"
      spellCheck={false}
      className="w-full appearance-none border-0 bg-transparent p-0 py-1 text-base text-zinc-100 placeholder-zinc-500 outline-none focus:ring-0"
      {...props}
    />
  </div>
);

export const SubmitButton: React.FC<{ loading?: boolean; children: React.ReactNode }> = ({ loading, children }) => (
  <button
    type="submit"
    disabled={loading}
    className="inline-flex h-12 w-full items-center justify-center gap-2 rounded bg-zinc-100 px-4 text-base font-semibold text-zinc-900 duration-150 hover:bg-white hover:drop-shadow-cta disabled:cursor-wait"
  >
    {loading ? <Cog6ToothIcon className="h-5 w-5 motion-safe:animate-spin" aria-hidden="true" /> : null}
    {children}
  </button>
);
