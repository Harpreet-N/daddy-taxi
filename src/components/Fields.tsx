import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { DEUTSCH_WAGRAM, DISTRICTS, TOWNS } from '../lib/districts';

interface FieldProps {
  label: string;
  hint?: string;
  error?: string;
}

function Field({
  label,
  hint,
  error,
  children,
}: FieldProps & { children: (props: { id: string; 'aria-invalid': boolean; 'aria-describedby'?: string }) => ReactNode }) {
  const id = useId();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="label">
        {label}
      </label>
      {children({ id, 'aria-invalid': Boolean(error), 'aria-describedby': error || hint ? `${id}-info` : undefined })}
      {(error || hint) && (
        <p id={`${id}-info`} className={`mt-1.5 text-base leading-snug ${error ? 'font-semibold text-carrot-dark' : 'text-moss'}`}>
          {error || hint}
        </p>
      )}
    </div>
  );
}

export function TextField({ label, hint, error, ...input }: FieldProps & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(aria) => <input className="input" {...input} {...aria} />}
    </Field>
  );
}

export function TextArea({ label, hint, error, ...input }: FieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(aria) => <textarea className="input" rows={3} {...input} {...aria} />}
    </Field>
  );
}

export function DistrictField({
  label,
  hint,
  error,
  placeholder,
  withDeutschWagram = false,
  ...select
}: FieldProps & { placeholder: string; withDeutschWagram?: boolean } & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(aria) => (
        <select className="input" {...select} {...aria}>
          <option value="">{placeholder}</option>
          {DISTRICTS.map((d) => (
            <option key={d.nr} value={d.nr}>
              {d.nr}. {d.name}
            </option>
          ))}
          {withDeutschWagram && <option value={DEUTSCH_WAGRAM}>Deutsch-Wagram</option>}
          {withDeutschWagram && TOWNS.map((town) => <option key={town.nr} value={town.nr}>{town.name}</option>)}
        </select>
      )}
    </Field>
  );
}

interface ChoiceProps<T extends string | number> {
  label: string;
  options: { value: T; label: string }[];
  value: T | null;
  onChange: (value: T) => void;
  columns: string;
  error?: string;
}

export function Choice<T extends string | number>({ label, options, value, onChange, columns, error }: ChoiceProps<T>) {
  const name = useId();
  return (
    <fieldset className="relative min-w-0">
      <legend className="label">{label}</legend>
      <div className={`grid gap-2 ${columns}`}>
        {options.map((option) => (
          <label key={option.value} className="choice">
            <input
              type="radio"
              name={name}
              className="sr-only"
              aria-invalid={Boolean(error)}
              aria-describedby={error ? `${name}-info` : undefined}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
            />
            {option.label}
          </label>
        ))}
      </div>
      {error && (
        <p id={`${name}-info`} className="mt-1.5 text-base font-semibold leading-snug text-carrot-dark">
          {error}
        </p>
      )}
    </fieldset>
  );
}
