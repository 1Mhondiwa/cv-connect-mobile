import { Avatar, Button, Fill, Row } from '../../components/ui';
import api from '../../lib/api';
import { pickPicture, upload } from '../../lib/files';
import { useAction } from '../../lib/useAction';

// Shows, changes and removes a picture. `role` is the API path of its owner.
const ProfilePicture = ({ role, name, src }) => {
  const { run, isBusy } = useAction(`/${role}/profile`);
  const path = `/${role}/profile-image`;
  const choose = () => run(async () => {
    const image = await pickPicture();
    if (image) await upload(path, { image });
  });
  return (
    <Row gap={16} wrap={false}>
      <Avatar name={name} src={src} size={80} />
      <Fill>
        <Row>
          <Button variant="outline" icon="camera" loading={isBusy} onPress={choose}>{src ? 'Change picture' : 'Add picture'}</Button>
          {src && <Button variant="quiet" disabled={isBusy} onPress={() => run(() => api.delete(path))}>Remove</Button>}
        </Row>
      </Fill>
    </Row>
  );
};

export default ProfilePicture;
