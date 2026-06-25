/* eslint-disable @typescript-eslint/no-explicit-any */
const url = `https://api.cloudinary.com/v1_1/dacotr4pz/upload`;

export const uploadFile = async (file: any) => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", "dev-2-win");
  formData.append("resource_type", "auto");  // Let Cloudinary auto-detect the resource type

  try {
    const response = await fetch(url, {
      method: "POST",
      body: formData,
    });

    const responseData = await response.json();

    if (!response.ok) {
      console.error('Cloudinary upload error:', responseData);
      throw new Error(responseData.error?.message || 'Upload failed');
    }

    return responseData;
  } catch (error) {
    console.error('Upload error:', error);
    throw error;
  }
};
