import * as DocumentPicker from 'expo-document-picker';
import api from '../../src/lib/api';
import { MAX_MEGABYTES, PDF, pickDocument, upload } from '../../src/lib/files';

const choose = (file) => jest.spyOn(DocumentPicker, 'getDocumentAsync').mockResolvedValue(file ? { canceled: false, assets: [file] } : { canceled: true });
const pdf = { uri: 'file:///contract.pdf', name: 'contract.pdf', mimeType: 'application/pdf', size: 1000 };

describe('pickDocument', () => {
  it('returns the file, or null when nobody chose one', async () => {
    choose(pdf);
    expect(await pickDocument(PDF)).toEqual(pdf);
    choose(null);
    expect(await pickDocument(PDF)).toBeNull();
  });
  it('explains why a file cannot be used', async () => {
    choose({ ...pdf, mimeType: 'image/png' });
    await expect(pickDocument(PDF)).rejects.toThrow('PDF');
    choose({ ...pdf, size: MAX_MEGABYTES * 1024 * 1024 + 1 });
    await expect(pickDocument(PDF)).rejects.toThrow('smaller than 4 MB');
  });
});

it('sends files by their address on the phone, and leaves out empty values', async () => {
  const append = jest.spyOn(FormData.prototype, 'append');
  const post = jest.spyOn(api, 'post').mockResolvedValue({});
  await upload('/hiring/hire', { contract_pdf: pdf, project_title: 'Checkout', notes: null });
  expect(append.mock.calls).toEqual([
    ['contract_pdf', { uri: pdf.uri, name: pdf.name, type: pdf.mimeType }],
    ['project_title', 'Checkout'],
  ]);
  expect(post).toHaveBeenCalledWith('/hiring/hire', expect.any(FormData), { headers: { 'Content-Type': 'multipart/form-data' } });
});
