import {
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
} from "react";

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost";
}) {
  const styles = {
    primary:
      "bg-accent text-white hover:bg-accent-dark shadow-sm disabled:bg-slate-300 disabled:text-white",
    secondary:
      "bg-white text-ink border border-line hover:border-accent/40 hover:bg-accent-soft/50 disabled:opacity-50",
    ghost: "bg-transparent text-muted hover:text-ink disabled:opacity-40",
  }[variant];

  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${styles} ${className}`}
      {...props}
    />
  );
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold">{label}</span>
      {children}
      {hint ? <span className="mt-1.5 block text-xs leading-relaxed text-muted">{hint}</span> : null}
    </label>
  );
}

const controlClass =
  "w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20";

export function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`${controlClass} ${props.className ?? ""}`}
    />
  );
}

export function Select(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative">
      <select
        {...props}
        className={`${controlClass} cursor-pointer appearance-none pr-10 ${props.className ?? ""}`}
      />
      <span className="pointer-events-none absolute inset-y-0 right-3 grid place-items-center text-muted">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path
            d="M3 5l4 4 4-4"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      </span>
    </div>
  );
}

export function ChoiceCard({
  selected,
  title,
  description,
  onClick,
  disabled,
  recommended,
  icon,
}: {
  selected: boolean;
  title: string;
  description?: string;
  onClick: () => void;
  disabled?: boolean;
  recommended?: boolean;
  icon?: ReactNode;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`w-full rounded-2xl border px-4 py-3.5 text-left transition ${
        selected
          ? "border-accent bg-accent-soft/80 shadow-sm ring-1 ring-accent/15"
          : "border-line bg-white hover:border-accent/35 hover:bg-accent-soft/20"
      } ${disabled ? "opacity-50" : ""}`}
    >
      <div className="flex items-start gap-3">
        {icon}
        <span
          className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border ${
            selected ? "border-accent bg-accent text-white" : "border-slate-300 bg-white"
          }`}
        >
          {selected ? (
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path
                d="M2.5 6.2 4.8 8.5 9.5 3.5"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          ) : null}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold">{title}</span>
            {recommended ? (
              <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                Recomendado
              </span>
            ) : null}
          </span>
          {description ? (
            <span className="mt-0.5 block text-xs leading-relaxed text-muted">
              {description}
            </span>
          ) : null}
        </span>
      </div>
    </button>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  description,
  plain,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  description?: string;
  plain?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`flex w-full items-center justify-between gap-4 text-left ${
        plain ? "" : "rounded-2xl border border-line bg-white px-4 py-3"
      }`}
    >
      <span>
        <span className="block text-sm font-semibold">{label}</span>
        {description ? (
          <span className="mt-0.5 block text-xs text-muted">{description}</span>
        ) : null}
      </span>
      <span
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
          checked ? "bg-accent" : "bg-slate-300"
        }`}
      >
        <span
          className="absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition"
          style={{ left: checked ? 22 : 2 }}
        />
      </span>
    </button>
  );
}

export function TagList({
  values,
  onChange,
  placeholder,
  validate,
}: {
  values: string[];
  onChange: (values: string[]) => void;
  placeholder: string;
  validate?: (value: string) => boolean;
}) {
  const [error, setError] = useState("");

  return (
    <div>
      <div className="flex flex-wrap gap-2 rounded-2xl border border-line bg-white p-2">
        {values.map((value) => (
          <span
            key={value}
            className="inline-flex items-center gap-1 rounded-lg bg-accent-soft px-2 py-1 text-xs font-semibold text-accent-dark"
          >
            {value}
            <button
              type="button"
              className="text-accent hover:text-ink"
              onClick={() => onChange(values.filter((item) => item !== value))}
              aria-label={`Quitar ${value}`}
            >
              ×
            </button>
          </span>
        ))}
        <input
          className="min-w-32 flex-1 bg-transparent px-2 py-1 text-sm outline-none"
          placeholder={placeholder}
          onKeyDown={(event) => {
            if (event.key !== "Enter" && event.key !== ",") return;
            event.preventDefault();
            const next = event.currentTarget.value.trim().replace(/^\./, "").toLowerCase();
            if (!next) return;
            if (validate && !validate(next)) {
              setError("Solo letras y números, sin el punto. Ejemplo: pdf");
              return;
            }
            setError("");
            if (!values.includes(next)) onChange([...values, next]);
            event.currentTarget.value = "";
          }}
        />
      </div>
      {error ? <p className="mt-1.5 text-xs text-red-700">{error}</p> : null}
    </div>
  );
}

export function SectionTitle({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="mb-6">
      <h2 className="text-[1.7rem] font-bold tracking-tight text-ink">{title}</h2>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">{description}</p>
    </div>
  );
}
