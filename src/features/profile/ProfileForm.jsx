import { useQueryClient } from '@tanstack/react-query';
import { Alert, Button, Field, useNotify } from '../../components/ui';
import api from '../../lib/api';
import { refresh } from '../../lib/queries';
import { requireValues, useForm } from '../../lib/useForm';

// Edits a profile. `fields` lists [name, input] pairs, and `path` is where it is saved.
const ProfileForm = ({ path, profile, fields }) => {
  const client = useQueryClient();
  const { notify } = useNotify();
  const form = useForm(Object.fromEntries(fields.map(([name]) => [name, profile[name]])), async (values) => {
    requireValues(values, Object.fromEntries(fields.filter(([, input]) => input.required).map(([name, input]) => [name, input.label])));
    await api.put(path, values);
    await refresh(client, path);
    notify('Your details were saved.');
  });
  return (
    <>
      {fields.map(([name, input]) => <Field key={name} {...input} {...form.field(name)} />)}
      <Alert>{form.error}</Alert>
      <Button loading={form.isSaving} onPress={form.submit}>Save</Button>
    </>
  );
};

export default ProfileForm;
