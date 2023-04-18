import Share from 'react-native-share';
import * as SMS from 'expo-sms';
import RNFetchBlob from 'rn-fetch-blob';
import RNFS from 'react-native-fs';
import * as MediaLibrary from 'expo-media-library';
import { PlatformProps, ShareOptionProps } from './types';
// import {
//   CreativeKit,
//   PhotoContentParams,
//   VideoContentParams,
// } from '@snapchat/snap-kit-react-native';

const getBase64Data = async (url: string, type: string) => {
  const extension = type === 'image' ? '.jpeg' : '.mp4';
  const fs = RNFetchBlob.fs;
  const fileName = `${new Date().getTime()}.${extension}`;
  const resp = await RNFetchBlob.config({
    fileCache: true,
    path: RNFS.DocumentDirectoryPath + fileName,
  }).fetch('GET', url);
  const filePath = resp.path();
  const base64Data = await resp.readFile('base64');
  await fs.unlink(resp.path());
  return { base64Data, filePath };
};

const shareToSMS = async ({ url, type, contacts }) => {
  const { base64Data } = await getBase64Data(url, type);
  try {
    await SMS.sendSMSAsync(
      contacts,
      'Hey, checkout this meme I found on Schmooze!',
      {
        attachments: {
          uri:
            type === 'image'
              ? 'data:image/png;base64,' + base64Data
              : 'data:video/mp4;base64,' + base64Data,
          mimeType: type === 'image' ? 'image/png' : 'video/mp4',
          filename: type === 'image' ? 'SomeFileName.png' : 'SomeFileName.mp4',
        },
      }
    );
  } catch (e) {
    console.log(e);
  }
};

const shareToSnapchatAndroid = async ({ url, type }: PlatformProps) => {
  const { base64Data } = await getBase64Data(url, type);
  const options = {
    social: Share.Social.SNAPCHAT,
    forceDialog: true,
    type: type === 'image' ? 'image/png' : 'video/mp4',
    url:
      type === 'image'
        ? 'data:image/png;base64,' + base64Data
        : 'data:video/mp4;base64,' + base64Data,
  };
  try {
    await Share.shareSingle(options);
  } catch (error) {
    console.log(error);
  }
};
const shareToSnapchatIOS = async ({ url, type }: PlatformProps) => {
  console.log(url, type);
  /**

      try {
        const photoContent: PhotoContentParams = {
          content: {
            uri: `file://${resp.data}`,
          },
        };
        if (type === 'image') {
          CreativeKit.sharePhoto(photoContent)
            .then(() => {
              // handle success
            })
            .catch((error) => {
              console.log(error);
              // handle error
            });
        } else {
          console.log(resp.data);
          const videoContent: VideoContentParams = {
            content: {
              uri: `file://${resp.data}`,
            },
          };
          CreativeKit.shareVideo(videoContent)
            .then(() => {
              //
            })
            .catch((e) => {
              console.log(e);
            });
        }
        // remove the image or pdf from device's storage
        await RNFS.unlink(resp.path());
      } catch (e) {
        console.log(e);
      }
       */
};

const shareToInstagramStory = async ({ url, type }: PlatformProps) => {
  const { base64Data } = await getBase64Data(url, type);
  const options = {
    social: Share.Social.INSTAGRAM_STORIES,
    appId: '706012913741273',
    forceDialog: true,
    type: type === 'image' ? 'image/png' : 'video/mp4',
    backgroundImage:
      type === 'image'
        ? 'data:image/png;base64,' + base64Data
        : 'data:video/mp4;base64,' + base64Data,
  };
  try {
    await Share.shareSingle(options);
  } catch (error) {
    console.log(error);
  }
};

const shareToInstagramDirect = async ({ url, type }: PlatformProps) => {
  const { base64Data } = await getBase64Data(url, type);
  const options = {
    social: Share.Social.INSTAGRAM,
    appId: '706012913741273',
    forceDialog: true,
    type: type === 'image' ? 'image/png' : 'video/mp4',
    url:
      type === 'image'
        ? 'data:image/png;base64,' + base64Data
        : 'data:video/mp4;base64,' + base64Data,
  };
  try {
    await Share.shareSingle(options);
  } catch (error) {
    console.log(error);
  }
};

const openShareOptions = async ({ url, type }: ShareOptionProps) => {
  const { base64Data } = await getBase64Data(url, type);
  const options = {
    forceDialog: true,
    type: type === 'image' ? 'image/png' : 'video/mp4',
    url:
      type === 'image'
        ? 'data:image/png;base64,' + base64Data
        : 'data:video/mp4;base64,' + base64Data,
  };
  try {
    await Share.open(options);
  } catch (error) {
    console.log(error);
  }
};

const shareToFacebookStory = async ({ url, type }: PlatformProps) => {
  const { base64Data } = await getBase64Data(url, type);
  const options = {
    social: Share.Social.FACEBOOK_STORIES,
    appId: '706012913741273',
    forceDialog: true,
    type: type === 'image' ? 'image/png' : 'video/mp4',
    backgroundImage:
      type === 'image'
        ? 'data:image/png;base64,' + base64Data
        : 'data:video/mp4;base64,' + base64Data,
  };
  try {
    await Share.shareSingle(options);
  } catch (error) {
    console.log(error);
  }
};
const saveMediaToGallery = async ({ url, type }) => {
  try {
    const result: MediaLibrary.PermissionResponse =
      await MediaLibrary.getPermissionsAsync();
    if (!result.granted) {
      await MediaLibrary.requestPermissionsAsync();
    }
    const res = await RNFetchBlob.config({
      fileCache: true,
      appendExt: type === 'video' ? 'mp4' : 'png',
    }).fetch('GET', url);

    // Get the file path
    const filePath = res.path();

    // Save the image to the gallery
    await MediaLibrary.saveToLibraryAsync(filePath);
    // console.log(result);
    return true;
  } catch (e) {
    console.log(e);
    return false;
  }
};

const shareToWhatsapp = async ({ url, type }: PlatformProps) => {
  const { base64Data } = await getBase64Data(url, type);
  const options = {
    social: Share.Social.WHATSAPP,
    forceDialog: true,
    type: type === 'image' ? 'image/png' : 'video/mp4',
    url:
      type === 'image'
        ? 'data:image/png;base64,' + base64Data
        : 'data:video/mp4;base64,' + base64Data,
  };
  try {
    await Share.shareSingle(options);
  } catch (error) {
    console.log(error);
  }
};

const shareToTwitter = async ({ url, type }: PlatformProps) => {
  const { base64Data } = await getBase64Data(url, type);
  const options = {
    social: Share.Social.TWITTER,
    forceDialog: true,
    type: type === 'image' ? 'image/png' : 'video/mp4',
    url:
      type === 'image'
        ? 'data:image/png;base64,' + base64Data
        : 'data:video/mp4;base64,' + base64Data,
  };
  try {
    await Share.shareSingle(options);
  } catch (error) {
    console.log(error);
  }
};

export {
  openShareOptions,
  shareToInstagramStory,
  shareToFacebookStory,
  shareToSnapchatAndroid,
  shareToInstagramDirect,
  shareToSnapchatIOS,
  shareToSMS,
  saveMediaToGallery,
  shareToWhatsapp,
  shareToTwitter,
};
