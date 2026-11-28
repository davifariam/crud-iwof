"use client";

import { useId } from "react";

import styles from "./form-field.module.css";

interface FormFieldProps {
  label: string;
  name: string;
  type?: "text" | "email";
  value: string;
  error?: string;
  autoComplete?: string;
  onChange: (value: string) => void;
}

export function FormField({
  label,
  name,
  type = "text",
  value,
  error,
  autoComplete,
  onChange,
}: FormFieldProps) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        name={name}
        type={type}
        value={value}
        autoComplete={autoComplete}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        onChange={(event) => onChange(event.target.value)}
      />
      {error && (
        <p id={errorId} className={styles.error}>
          {error}
        </p>
      )}
    </div>
  );
}