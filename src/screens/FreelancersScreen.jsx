import { useState } from 'react';
import { Avatar, Button, EmptyState, Facts, Field, Grid, Item, QueryView, Row, Screen, StatusBadge } from '../components/ui';
import FreelancerSheet from '../features/profile/FreelancerSheet';
import { formatRate, fullName, plural } from '../lib/format';
import { useApi } from '../lib/queries';

const FreelancersScreen = () => {
  const [search, setSearch] = useState('');
  const [openId, setOpenId] = useState(null);
  const words = search.toLowerCase().trim();
  const matches = (person) => [fullName(person), person.headline, person.email, ...person.skills.map((skill) => skill.skill_name)].join(' ').toLowerCase().includes(words);
  return (
    <Screen>
      <Field label="Search" placeholder="Name or skill" autoCorrect={false} value={search} onChange={setSearch} />
      <QueryView query={useApi('/admin/freelancers')} select={(data) => data.freelancers.filter(matches)} empty={<EmptyState icon="people-outline" title="No freelancers found" />}>
        {(people) => (
          <Grid>
            {people.map((person) => (
              <Item key={person.freelancer_id} title={fullName(person)} subtitle={person.headline} picture={<Avatar name={fullName(person)} src={person.profile_picture_url} />} badge={<StatusBadge status={person.availability_status} />}>
                <Facts items={[plural(person.years_experience || 0, 'year'), formatRate(person.hourly_rate), !person.is_approved && 'Waiting for approval']} />
                <Row><Button variant="outline" onPress={() => setOpenId(person.freelancer_id)}>View</Button></Row>
              </Item>
            ))}
          </Grid>
        )}
      </QueryView>
      {openId && <FreelancerSheet freelancerId={openId} onClose={() => setOpenId(null)} />}
    </Screen>
  );
};

export default FreelancersScreen;
