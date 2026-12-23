import { Card, Field, QueryView, Screen } from '../components/ui';
import ProfilePicture from '../features/account/ProfilePicture';
import SecurityCards from '../features/account/SecurityCards';
import { profileCompletion } from '../features/profile/completion';
import CvUpload from '../features/profile/CvUpload';
import { EDUCATION, SKILL, WORK } from '../features/profile/entryKinds';
import EntryList from '../features/profile/EntryList';
import ProfileForm from '../features/profile/ProfileForm';
import api from '../lib/api';
import { fullName } from '../lib/format';
import { useApi } from '../lib/queries';
import { useAction } from '../lib/useAction';

const PROFILE = '/freelancer/profile';
const AVAILABILITY = [['available', 'Available'], ['busy', 'Open to offers'], ['unavailable', 'Not available']];
const FIELDS = [
  ['first_name', { label: 'First name', required: true }],
  ['last_name', { label: 'Last name', required: true }],
  ['headline', { label: 'Headline', placeholder: 'Senior Full-Stack Developer' }],
  ['phone', { label: 'Phone', kind: 'tel' }],
  ['address', { label: 'Location' }],
  ['years_experience', { label: 'Years of experience', kind: 'number' }],
  ['hourly_rate', { label: 'Hourly rate (ZAR)', kind: 'number' }],
  ['linkedin_url', { label: 'LinkedIn', kind: 'url', placeholder: 'https://' }],
  ['github_url', { label: 'GitHub', kind: 'url', placeholder: 'https://' }],
  ['summary', { label: 'Summary', rows: 5 }],
];

const Availability = ({ value }) => {
  const { run } = useAction(PROFILE);
  return <Field label="Availability" options={AVAILABILITY} value={value} onChange={(status) => run(() => api.put('/freelancer/availability', { availability_status: status }))} />;
};

// Everything a freelancer shows to companies, in one place
const ProfileScreen = () => (
  <Screen>
    <QueryView query={useApi(PROFILE)} select={(data) => data.profile}>
      {(profile) => {
        const { percent, missing } = profileCompletion(profile);
        const { work_experience: jobs = [], education = [] } = profile.cv?.parsed_data || {};
        return (
          <>
            <Card title={percent === 100 ? 'Your profile is complete' : `Your profile is ${percent}% complete`} subtitle={missing.length > 0 ? `Add ${missing[0]} next.` : 'Companies see everything they need.'}>
              <ProfilePicture role="freelancer" name={fullName(profile)} src={profile.profile_picture_url} />
              <Availability value={profile.availability_status} />
            </Card>
            <CvUpload cv={profile.cv} />
            <EntryList kind={SKILL} entries={profile.skills || []} />
            <EntryList kind={WORK} entries={jobs} />
            <EntryList kind={EDUCATION} entries={education} />
            <Card title="About you"><ProfileForm key={profile.updated_at} path={PROFILE} profile={profile} fields={FIELDS} /></Card>
          </>
        );
      }}
    </QueryView>
    <SecurityCards />
  </Screen>
);

export default ProfileScreen;
