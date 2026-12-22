import { Button } from '../../components/ui';
import { PDF, pickDocument, upload } from '../../lib/files';
import { useAction } from '../../lib/useAction';

const SignedUpload = ({ contract }) => {
  const { run, isBusy } = useAction('/freelancer/hiring/history');
  const send = () => run(async () => {
    const file = await pickDocument(PDF);
    if (file) await upload(`/freelancer/contract/${contract.hire_id}/upload-signed`, { signed_contract: file });
  });
  return <Button icon="cloud-upload" loading={isBusy} onPress={send}>{contract.signed_contract_pdf_path ? 'Replace signed copy' : 'Upload signed copy'}</Button>;
};

export default SignedUpload;
