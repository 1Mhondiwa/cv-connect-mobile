import { Card, QueryView, Screen } from '../components/ui';
import ProfilePicture from '../features/account/ProfilePicture';
import SecurityCards from '../features/account/SecurityCards';
import ProfileForm from '../features/profile/ProfileForm';
import { useApi } from '../lib/queries';

const PROFILE = '/associate/profile';
const FIELDS = [
  ['contact_person', { label: 'Contact person', required: true }],
  ['industry', { label: 'Industry', required: true }],
  ['phone', { label: 'Phone', kind: 'tel' }],
  ['website', { label: 'Website', kind: 'url', placeholder: 'https://' }],
  ['address', { label: 'Address' }],
];

const CompanyAccountScreen = () => (
  <Screen>
    <QueryView query={useApi(PROFILE)} select={(data) => data.profile}>
      {(profile) => (
        <Card title={profile.company_name || profile.contact_person}>
          <ProfilePicture role="associate" name={profile.company_name || profile.contact_person} src={profile.profile_picture_url} />
          <ProfileForm path={PROFILE} profile={profile} fields={FIELDS} />
        </Card>
      )}
    </QueryView>
    <SecurityCards />
  </Screen>
);

export default CompanyAccountScreen;
