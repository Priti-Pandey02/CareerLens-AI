/**
 * Accessible form field wrapper with consistent label, optional hint, and input styling.
 */
function FormField({
  id,
  label,
  optional = false,
  hint = '',
  children,
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="block text-sm font-medium text-slate-700"
        >
          {label}
          {optional && (
            <span className="ml-1.5 font-normal text-slate-400">(optional)</span>
          )}
        </label>
        {hint && <span className="text-xs text-slate-400">{hint}</span>}
      </div>
      {children}
    </div>
  )
}

export const INPUT_CLASSES =
  'block w-full rounded-[10px] border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/15 focus:outline-none'

export default FormField
