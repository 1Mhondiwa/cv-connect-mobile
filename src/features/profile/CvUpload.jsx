import { Button, Card, Text } from '../../components/ui';
import { CV_TYPES, MAX_MEGABYTES, pickDocument, upload } from '../../lib/files';
import { formatDate } from '../../lib/format';
import { openFile } from '../../lib/openFile';
import { useAction } from '../../lib/useAction';

// The API reads skills, jobs and education from the file.
const CvUpload = ({ cv }) => {
  const { run, isBusy } = useAction('/freelancer/profile', '/freelancer/activity');
  const choose = () => run(async () => {
    const file = await pickDocument(CV_TYPES);
    if (file) await upload('/freelancer/cv/upload', { cv: file });
  });
  return (
    <Card title="CV" subtitle="Upload it once and we fill in your skills, jobs and education.">
      {cv && <Text>{cv.original_filename}, uploaded {formatDate(cv.upload_date)}</Text>}
      <Button icon="cloud-upload" loading={isBusy} onPress={choose}>{cv ? 'Replace your CV' : 'Upload your CV'}</Button>
      {cv && <Button variant="outline" icon="document-text-outline" onPress={() => openFile(`/cv/${cv.stored_filename}`)}>Open it</Button>}
      <Text variant="small">PDF, Word or text, up to {MAX_MEGABYTES} MB</Text>
    </Card>
  );
};

export default CvUpload;
