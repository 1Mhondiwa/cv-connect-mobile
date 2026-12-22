import { useState } from 'react';
import { Avatar, Button, EmptyState, Facts, Field, Grid, Item, QueryView, Row, Sheet, StatusBadge, Tags, Text } from '../../components/ui';
import api from '../../lib/api';
import { fullName, plural } from '../../lib/format';
import { useApi } from '../../lib/queries';
import { useAction } from '../../lib/useAction';

const skillsOf = (person) => person.skills.map((skill) => skill.skill_name);
const countMatches = (person, skills) => {
  const known = new Set(skillsOf(person).map((skill) => skill.toLowerCase()));
  return skills.filter((skill) => known.has(skill.toLowerCase())).length;
};

// Staff choose freelancers for a request. The best skill matches come first.
const RecommendSheet = ({ request, onClose }) => {
  const { run, isBusy } = useAction('/admin/associate-requests', '/admin/stats');
  const [search, setSearch] = useState('');
  const [notes, setNotes] = useState('');
  const [chosen, setChosen] = useState([]);
  const [best, setBest] = useState(null);

  const toggle = (id) => {
    setChosen((ids) => (ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id]));
    if (best === id) setBest(null);
  };
  const send = async () => {
    const isSent = await run(() => api.post(`/admin/associate-requests/${request.request_id}/recommendations`, {
      freelancer_ids: chosen, admin_notes: notes, highlighted_freelancers: best ? [best] : [],
    }), `${request.company_name} can now see your recommendations.`);
    if (isSent) onClose();
  };
  const choose = ({ freelancers }) => freelancers
    .filter((person) => person.availability_status !== 'unavailable')
    .filter((person) => [fullName(person), person.headline, ...skillsOf(person)].join(' ').toLowerCase().includes(search.toLowerCase().trim()))
    .map((person) => ({ ...person, matches: countMatches(person, request.required_skills) }))
    .sort((a, b) => b.matches - a.matches || b.years_experience - a.years_experience);

  return (
    <Sheet title={`Recommend for “${request.title}”`} onClose={onClose}>
      <Text>{request.description}</Text>
      <Tags items={request.required_skills} />
      <Field label="Why you suggest them" rows={2} value={notes} onChange={setNotes} />
      <Button icon="send" loading={isBusy} disabled={chosen.length === 0} onPress={send}>{`Recommend ${plural(chosen.length, 'freelancer')}`}</Button>
      <Field label="Search" placeholder="Name or skill" value={search} onChange={setSearch} />
      <QueryView query={useApi('/admin/freelancers')} select={choose} empty={<EmptyState icon="search" title="Nobody matches this search" />}>
        {(people) => (
          <Grid>
            {people.map((person) => {
              const id = person.freelancer_id;
              const isChosen = chosen.includes(id);
              return (
                <Item key={id} title={fullName(person)} subtitle={person.headline} picture={<Avatar name={fullName(person)} src={person.profile_picture_url} />} badge={<StatusBadge status={person.availability_status} />} featured={isChosen}>
                  <Tags items={skillsOf(person)} />
                  <Facts items={[plural(person.years_experience || 0, 'year'), `${person.matches} of ${request.required_skills.length} skills match`]} />
                  <Row>
                    <Button variant={isChosen ? 'primary' : 'outline'} icon={isChosen ? 'checkmark' : 'add'} onPress={() => toggle(id)}>{isChosen ? 'Chosen' : 'Choose'}</Button>
                    {isChosen && <Button variant={best === id ? 'primary' : 'quiet'} icon="star" onPress={() => setBest(best === id ? null : id)}>Best match</Button>}
                  </Row>
                </Item>
              );
            })}
          </Grid>
        )}
      </QueryView>
    </Sheet>
  );
};

export default RecommendSheet;
