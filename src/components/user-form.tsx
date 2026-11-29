"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";

import { getErrorMessage } from "@/lib/get-error-message";
import { validateUserInput } from "@/lib/user-validation";
import { ApiError } from "@/services/user-service";
import type { FieldErrors, UserInput } from "@/types/user";

import { FormField } from "./form-field";
import styles from "./user-form.module.css";

interface UserFormProps {
  initialValues?: UserInput;
  submitLabel: string;
  onSubmit: (input: UserInput) => Promise<void>;
}

const EMPTY_VALUES: UserInput = { name: "", email: "" };

export function UserForm({
  initialValues = EMPTY_VALUES,
  submitLabel,
  onSubmit,
}: UserFormProps) {
  const [values, setValues] = useState<UserInput>(initialValues);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const formRef = useRef<HTMLFormElement>(null);
  const shouldFocusError = useRef(false);

  useEffect(() => {
    if (!shouldFocusError.current) {
      return;
    }

    shouldFocusError.current = false;
    formRef.current
      ?.querySelector<HTMLElement>('[aria-invalid="true"]')
      ?.focus();
  }, [fieldErrors]);

  function showFieldErrors(errors: FieldErrors) {
    shouldFocusError.current = Object.keys(errors).length > 0;
    setFieldErrors(errors);
  }

  function handleChange(field: keyof UserInput, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => ({ ...current, [field]: undefined }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const validation = validateUserInput(values);

    if (!validation.success) {
      showFieldErrors(validation.errors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      await onSubmit(validation.data);
    } catch (err) {
      if (err instanceof ApiError) {
        showFieldErrors(err.fieldErrors);
      }

      setFormError(getErrorMessage(err));
      setIsSubmitting(false);
    }
  }

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      noValidate
      className={styles.form}
    >
      {formError && (
        <p role="alert" className="alert">
          {formError}
        </p>
      )}

      <FormField
        label="Nome"
        name="name"
        value={values.name}
        error={fieldErrors.name}
        autoComplete="name"
        onChange={(value) => handleChange("name", value)}
      />

      <FormField
        label="E-mail"
        name="email"
        type="email"
        value={values.email}
        error={fieldErrors.email}
        autoComplete="email"
        onChange={(value) => handleChange("email", value)}
      />

      <div className={styles.actions}>
        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
          {isSubmitting ? "Salvando..." : submitLabel}
        </button>
        <Link href="/" className="btn btn-secondary">
          Cancelar
        </Link>
      </div>
    </form>
  );
}