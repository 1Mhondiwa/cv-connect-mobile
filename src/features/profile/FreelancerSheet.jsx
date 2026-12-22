import { useState } from 'react';
import { Avatar, Button, Card, Details, Field, Item, QueryView, Sheet, StatusBadge, Tags, Text } from '../../components/ui';
import api from '../../lib/api';
import { formatDate, formatRate, fullName, plural } from '../../lib/format';
import { openFile } from '../../lib/openFile';
import { useApi } from '../../lib/queries';
import { useAction } from '../../lib/useAction';

const StaffNotes = ({ freelancer }) => {
  const path = `/admin/freelancers/${freelancer.freelancer_id}`;
  const saved = freelancer.admin_notes || '';
  const [notes, setNotes] = useState(saved);
  const { run, isBusy } = useAction('/admin/freelancers', `${path}/profile`);
  return (
    <Card title="Internal notes" subtitle="Only staff can see these.">
      <Field label="Notes" rows={3} value={notes} onChange={setNotes} />
      <Button loading={isBusy} disabled={notes === saved} onPress={() => run(() => api.put(`${path}/notes`, { notes }))}>{saved && notes === saved ? 'Saved' : 'Save notes'}</Button>
      {!freelancer.is_approved && <Button variant="outline" icon="checkmark" disabled={isBusy} onPress={() => run(() => api.put(`${path}/approve`, {}))}>Approve profile</Button>}
    </Card>
  );
};

const History = ({ title, entries }) => entries?.length > 0 && (
  <Card title={title}>{entries.map(({ key, name, note }) => <Details key={key} items={[[note, name]]} />)}</Card>
);

const between = (...parts) => parts.filter(Boolean).join(' · ');

// A freelancer's full profile, as staff see it
const FreelancerSheet = ({ freelancerId, onClose }) => (
  <Sheet title="Freelancer profile" onClose={onClose}>
    <QueryView query={useApi(`/admin/freelancers/${freelancerId}/profile`)} select={(data) => data.freelancer}>
      {(person) => {
        const { work_experience: jobs, education } = person.cv?.parsed_data || {};
        return (
          <>
            <Item title={fullName(person)} subtitle={person.headline} picture={<Avatar name={fullName(person)} src={person.profile_picture_url} size={56} />} badge={<StatusBadge status={person.availability_status} />}>
              {Boolean(person.summary) && <Text>{person.summary}</Text>}
              <Tags items={person.skills.map((skill) => skill.skill_name)} />
              <Details
                items={[
                  ['Email', person.email], ['Phone', person.phone], ['Location', person.address],
                  ['Experience', plural(person.years_experience || 0, 'year')], ['Rate', formatRate(person.hourly_rate)], ['Joined', formatDate(person.created_at)],
                ]}
              />
              {person.cv && <Button variant="outline" icon="document-text-outline" onPress={() => openFile(`/cv/${person.cv.stored_filename}`)}>Open the CV</Button>}
            </Item>
            <History title="Work experience" entries={jobs?.map((job) => ({ key: job.id || job.title, name: job.title, note: between(job.company, job.start_date) }))} />
            <History title="Education" entries={education?.map((item) => ({ key: item.id || item.degree, name: item.degree, note: between(item.institution, item.year) }))} />
            <StaffNotes key={person.updated_at} freelancer={person} />
          </>
        );
      }}
    </QueryView>
  </Sheet>
);

export default FreelancerSheet;
