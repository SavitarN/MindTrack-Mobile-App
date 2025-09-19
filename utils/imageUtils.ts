import { launchCamera } from 'react-native-image-picker';

export const pickImage = async (): Promise<string | null> => {
  console.log('camera screen clicked');
  const result = await launchCamera({
    mediaType: 'photo',
    includeBase64: false,
  });
  if (result.assets && result.assets.length > 0) {
    return result.assets[0].uri ?? null;
  }
  return null;
};
