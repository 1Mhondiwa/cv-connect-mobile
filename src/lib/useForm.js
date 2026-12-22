import { useState } from 'react';
import { errorMessage } from './format';

// State for a form: values, the submit in progress, and what went wrong.
export const useForm = (initial, onSubmit) => {
  const [values, setValues] = useState(initial);
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const set = (name, value) => setValues((current) => ({ ...current, [name]: value }));

  // Everything a field needs, by name
  const field = (name) => ({ value: values[name] ?? '', onChange: (value) => set(name, value) });

  const submit = async () => {
    if (isSaving) return;
    setError('');
    setIsSaving(true);
    try {
      await onSubmit(values);
    } catch (failure) {
      // An answer from the API, a failed connection, or a rule the form checked itself
      setError(failure.isAxiosError ? errorMessage(failure) : failure.message);
    } finally {
      setIsSaving(false);
    }
  };

  return { values, set, field, submit, error, isSaving, reset: () => setValues(initial) };
};

// Throws for the first empty value. `labels` maps names to what people see.
export const requireValues = (values, labels) => {
  const missing = Object.keys(labels).find((name) => !values[name] || !String(values[name]).trim());
  if (missing) throw new Error(`Please fill in: ${labels[missing]}.`);
};
