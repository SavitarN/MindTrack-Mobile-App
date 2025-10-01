export const uploadToCloudinary = async (uri: string): Promise<string> => {
  const data = new FormData();
  data.append('file', {
    uri,
    type: 'image/jpeg',
    name: 'selfie.jpg',
  } as any);
  data.append('upload_preset', 'mood_uploads');

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/dsc4dxpwm/image/upload`,
    { method: 'POST', body: data },
  );

  const file = await res.json();
  if (!res.ok) throw new Error(file.console.error?.message || 'Upload Failed');
  return file.secure_url;
};
