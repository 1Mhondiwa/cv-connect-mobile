import { Linking } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import { fileUrl } from './format';

// Opens a document in the phone's own viewer. The address the API gives is
// signed and stops working after two hours.
export const openFile = async (path) => {
  try {
    await WebBrowser.openBrowserAsync(fileUrl(path));
  } catch {
    await Linking.openURL(fileUrl(path));
  }
};
