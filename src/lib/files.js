import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import api from './api';

export const MAX_MEGABYTES = 4;

export const PDF = ['application/pdf'];
export const CV_TYPES = [
  ...PDF, 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain',
];

const firstOf = ({ canceled, assets }) => (canceled ? null : assets[0]);

// Both return the chosen file, or null when the person changes their mind.
export const pickDocument = async (types) => {
  const file = firstOf(await DocumentPicker.getDocumentAsync({ type: types }));
  if (file && !types.includes(file.mimeType)) throw new Error(types === PDF ? 'Please choose a PDF file.' : 'Please choose a PDF, Word or text file.');
  if (file && file.size > MAX_MEGABYTES * 1024 * 1024) throw new Error(`The file must be smaller than ${MAX_MEGABYTES} MB.`);
  return file;
};

export const pickPicture = async () => {
  const picture = firstOf(await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.7 }));
  return picture && { ...picture, name: picture.fileName || 'picture.jpg' };
};

const isPicked = (value) => typeof value === 'object' && 'uri' in value;
// A phone sends a file by its address on the device; a browser sends the file itself.
const toPart = ({ file, uri, name, mimeType }) => file || { uri, name, type: mimeType };

export const upload = (path, values) => {
  const data = new FormData();
  Object.entries(values).forEach(([name, value]) => {
    if (value !== null && value !== undefined) data.append(name, isPicked(value) ? toPart(value) : value);
  });
  return api.post(path, data, { headers: { 'Content-Type': 'multipart/form-data' } });
};
