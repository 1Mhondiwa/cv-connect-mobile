import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Alert, Button, Card, EmptyState, Field, Fill, Row, Sheet, Text, useNotify } from '../../components/ui';
import api from '../../lib/api';
import { refresh } from '../../lib/queries';
import { useAction } from '../../lib/useAction';
import { requireValues, useForm } from '../../lib/useForm';

const PROFILE = '/freelancer/profile';

const EntrySheet = ({ kind, entry, onClose }) => {
  const client = useQueryClient();
  const initial = Object.fromEntries(kind.fields.map(({ name, initial: value = '' }) => [name, entry?.[name] ?? value]));
  const form = useForm(initial, async (values) => {
    requireValues(values, Object.fromEntries(kind.fields.filter(({ input }) => input.required).map(({ name, input }) => [name, input.label])));
    await (entry ? api.put(`${kind.path}/${entry[kind.idKey]}`, values) : api.post(kind.path, values));
    await refresh(client, PROFILE);
    onClose();
  });
  return (
    <Sheet title={`${entry ? 'Edit' : 'Add'} ${kind.name}`} onClose={onClose}>
      {kind.fields.map(({ name, input }) => <Field key={name} {...input} {...form.field(name)} disabled={Boolean(entry) && name === kind.fixedField} />)}
      <Alert>{form.error}</Alert>
      <Button loading={form.isSaving} onPress={form.submit}>Save</Button>
    </Sheet>
  );
};

// A list on the profile that people can add to, edit and remove from.
// `kind` describes the entries: see entryKinds.js.
const EntryList = ({ kind, entries }) => {
  const { confirm } = useNotify();
  const { run } = useAction(PROFILE);
  // null: closed, {}: adding, { entry }: editing
  const [editor, setEditor] = useState(null);

  const remove = async (entry) => {
    const agreed = await confirm({ title: `Remove this ${kind.name}?`, message: kind.title(entry), action: 'Remove', danger: true });
    if (agreed) await run(() => api.delete(`${kind.path}/${entry[kind.idKey]}`));
  };

  return (
    <Card title={kind.heading} action={<Button variant="outline" icon="add" label={`Add ${kind.name}`} onPress={() => setEditor({})} />}>
      {entries.length === 0 && <EmptyState icon={kind.icon} title={`No ${kind.heading.toLowerCase()} yet`} />}
      {entries.map((entry) => (
        <Row key={entry[kind.idKey]} wrap={false}>
          <Fill>
            <Text variant="strong">{kind.title(entry)}</Text>
            {kind.lines(entry).filter(Boolean).map((line) => <Text key={line} variant="small">{line}</Text>)}
          </Fill>
          <Button variant="quiet" icon="pencil" label={`Edit ${kind.title(entry)}`} onPress={() => setEditor({ entry })} />
          <Button variant="quiet" icon="trash" label={`Remove ${kind.title(entry)}`} onPress={() => remove(entry)} />
        </Row>
      ))}
      {editor && <EntrySheet kind={kind} entry={editor.entry} onClose={() => setEditor(null)} />}
    </Card>
  );
};

export default EntryList;
