import Share, { Social } from 'react-native-share';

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

const openShareOptions = async ({ url, type }: ShareOptionProps) => {
  let filePath = '';

  const configOptions = {
    fileCache: true,
    path:
      RNFS.DocumentDirectoryPath +
      (type === 'image' ? '/SomeFileName.png' : '/SomeFileName.mp4'), // no difference when using jpeg / jpg / png /
  };
  RNFetchBlob.config(configOptions)
    .fetch('GET', url)
    .then(async (resp) => {
      filePath = resp.path();
      const options = {
        type: type === 'image' ? 'image/png' : 'video/mp4',
        url:
          type === 'video'
            ? `file://${resp.data}`
            : 'data:image/png;base64,' + (await resp.base64()),
      };
      await Share.open(options);
      // remove the image or pdf from device's storage
      await RNFS.unlink(filePath);
    });
};

const shareToSMS = async ({ url, type, contacts }) => {
  const configOptions = {
    fileCache: true,
    path:
      RNFS.DocumentDirectoryPath +
      (type === 'image' ? '/SomeFileName.png' : '/SomeFileName.mp4'), //
  };
  const response = await RNFetchBlob.config(configOptions).fetch('GET', url);
  console.log(await response.base64());
  if (response != null) {
    try {
      await SMS.sendSMSAsync(contacts, 'My sample HelloWorld message', {
        attachments: {
          uri: 'data:image/png;base64,' + (await response.base64()),
          mimeType: type === 'image' ? 'image/png' : 'video/mp4',
          filename: type === 'image' ? 'SomeFileName.png' : 'SomeFileName.mp4',
        },
      });
    } catch (e) {
      console.log(e);
    }
  }
};

const shareToInstagramStory = async ({ url, type }: PlatformProps) => {
  let filePath = '';

  const configOptions = {
    fileCache: true,
    path:
      RNFS.DocumentDirectoryPath +
      (type === 'video' ? '/SomeFileName.mp4' : '/SomeFileName.png'),
  };
  RNFetchBlob.config(configOptions)
    .fetch('GET', url)
    .then(async (resp) => {
      try {
        console.log(resp.base64());
        filePath = resp.path();
        console.log(filePath);
        if (type === 'image') {
          const options = {
            url: `file://${resp.path()}`,
            social: Social.InstagramStories,
            appId: '706012913741273',
            type: 'image/png',
            forceDialog: true,
            backgroundImage: `file://${resp.path()}`,

            // (Platform.OS === 'android' ? 'file://' + filePath)
          };
          await Share.shareSingle(options);
        } else {
          const options = {
            url: `file://${resp.path()}`,
            social: Social.InstagramStories,
            appId: '706012913741273',
            type: 'video/mp4',
            forceDialog: true,
            backgroundVideo: `file://${resp.path()}`,

            // (Platform.OS === 'android' ? 'file://' + filePath)
          };
          await Share.shareSingle(options);
        }
        // remove the image or pdf from device's storage
        await RNFS.unlink(filePath);
      } catch (e) {
        console.log(e);
      }
    });
};

const shareToSnapchat = async ({ url, type }: PlatformProps) => {
  const configOptions = {
    fileCache: true,
    path:
      RNFS.DocumentDirectoryPath +
      (type === 'video' ? '/SomeFileName.mp4' : '/SomeFileName.png'), // no difference when using jpeg / jpg / png /
  };
  RNFetchBlob.config(configOptions)
    .fetch('GET', url)
    .then(async () => {
      // try {
      //   const photoContent: PhotoContentParams = {
      //     content: {
      //       uri: `file://${resp.data}`,
      //     },
      //   };
      //   if (type === 'image') {
      //     CreativeKit.sharePhoto(photoContent)
      //       .then(() => {
      //         // handle success
      //       })
      //       .catch((error) => {
      //         console.log(error);
      //         // handle error
      //       });
      //   } else {
      //     console.log(resp.data);
      //     const videoContent: VideoContentParams = {
      //       content: {
      //         uri: `file://${resp.data}`,
      //       },
      //     };
      //     CreativeKit.shareVideo(videoContent)
      //       .then(() => {
      //         //
      //       })
      //       .catch((e) => {
      //         console.log(e);
      //       });
      //   }
      //   // remove the image or pdf from device's storage
      //   await RNFS.unlink(resp.path());
      // } catch (e) {
      //   console.log(e);
      // }
    });
};

const saveMediaToGallery = async ({ url, type }) => {
  try {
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

const shareToWhatsapp = async ({ url, type }) => {
  let filePath = '';

  const configOptions = {
    fileCache: true,
    path:
      RNFS.DocumentDirectoryPath +
      (type === 'video' ? '/SomeFileName.mp4' : '/SomeFileName.png'),
  };
  RNFetchBlob.config(configOptions)
    .fetch('GET', url)
    .then(async (resp) => {
      try {
        console.log(resp.base64());
        filePath = resp.path();
        console.log(filePath);
        if (type === 'image') {
          const options = {
            social: Social.Whatsapp,
            appId: '706012913741273',
            title: 'Share via',
            message: 'some message',
          };
          await Share.shareSingle(options);
        } else {
          const options = {
            url: `file://${resp.path()}`,
            social: Social.Whatsapp,
            appId: '706012913741273',
            type: 'video/mp4',

            // (Platform.OS === 'android' ? 'file://' + filePath)
          };
          await Share.shareSingle(options);
        }
        // remove the image or pdf from device's storage
        await RNFS.unlink(filePath);
      } catch (e) {
        console.log(e);
      }
    });
};

const shareToTwitter = async ({ url, type }) => {
  let filePath = '';

  const configOptions = {
    fileCache: true,
    path:
      RNFS.DocumentDirectoryPath +
      (type === 'video' ? '/SomeFileName.mp4' : '/SomeFileName.png'),
  };
  RNFetchBlob.config(configOptions)
    .fetch('GET', url)
    .then(async (resp) => {
      try {
        console.log(resp.base64());
        filePath = resp.path();
        console.log(filePath);
        if (type === 'image') {
          const options = {
            social: Social.Twitter,
            appId: '706012913741273',
            uri: 'data:image/png;base64,' + (await resp.base64()),
            url: `file://${resp.path()}`,
            type: 'image/png',
            title: 'Share via',
            message: 'some message',
          };
          await Share.shareSingle(options);
        } else {
          const options = {
            social: Social.Twitter,
            appId: '706012913741273',
            url: `file://${resp.path()}`,
            type: 'video/mp4',
            title: 'Share via',
            message: 'some message',

            // (Platform.OS === 'android' ? 'file://' + filePath)
          };
          await Share.shareSingle(options);
        }
        // remove the image or pdf from device's storage
        await RNFS.unlink(filePath);
      } catch (e) {
        console.log(e);
      }
    });
};

export {
  openShareOptions,
  shareToInstagramStory,
  shareToSnapchat,
  shareToSMS,
  saveMediaToGallery,
  shareToWhatsapp,
  shareToTwitter,
};
