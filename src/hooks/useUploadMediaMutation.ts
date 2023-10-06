import { Cloudinary } from '@cloudinary/url-gen';
import { upload } from 'cloudinary-react-native';
import Constants from 'expo-constants';

const CLOUDINARY_CLOUD_NAME: string =
  Constants.expoConfig?.extra?.cloudinaryCloudName;

const cloudinaryConfig = {
  cloud: {
    cloudName: CLOUDINARY_CLOUD_NAME,
  },
  url: {
    secure: true,
  },
};

const cloudinary = new Cloudinary(cloudinaryConfig);

const uploadToCloudinary = async () => {
  await upload(cloudinary, {
    file: 'imageFile.jpg',
    options: {
      upload_preset: 'sample_preset',
      tag: 'sample',
      unsigned: true,
    },
    callback: (error, response) => {
      if (error) {
        console.log(error);
      } else {
        console.log(response);
      }
    },
  });
};
export default uploadToCloudinary;
