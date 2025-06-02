import * as FileSystem from 'expo-file-system';

import { SMSShareMethodArgs, ShareMethodArgs } from './types';
import Share, { Social } from 'react-native-share';

import { Platform } from 'react-native';
import RNFetchBlob from 'rn-fetch-blob';
import { getContentUriAsync } from 'expo-file-system';
import { getLocalMediaData } from '@utils';
import { sendSMSAsync } from 'expo-sms';

const openNativeShareSheet = async ({
  url,
  type,
  isLocal,
  shareUrl,
  message,
}: ShareMethodArgs) => {
  if (shareUrl) {
    await Share.open({
      url: shareUrl,
      message: message ?? '',
    });
    return;
  }

  if (isLocal) {
    await Share.open({
      type: type === 'image' ? 'image/png' : 'video/mp4',
      url: 'file://' + url,
    });

    return;
  }
  const { base64 } = await getLocalMediaData({
    url,
    type,
    includeBase64: true,
  });
  await Share.open({
    type: type === 'image' ? 'image/png' : 'video/mp4',
    url: base64,
  });
};

const shareAsSMS = async ({
  url,
  type,
  contacts,
  isLocal,
  shareUrl,
  message,
}: SMSShareMethodArgs) => {
  if (shareUrl) {
    await sendSMSAsync(contacts, `${message ?? ''}\n${shareUrl}`);
    return;
  }

  if (isLocal) {
    const contentUri = await getContentUriAsync(url);
    await sendSMSAsync(
      contacts,
      'Hey, checkout this meme I found on Schmooze!',
      {
        attachments: {
          uri: contentUri,
          mimeType: type === 'image' ? 'image/png' : 'video/mp4',
          filename: type === 'image' ? 'SomeFileName.png' : 'SomeFileName.mp4',
        },
      }
    );
    return;
  }

  const { filePath } = await getLocalMediaData({
    type,
    url,
    includeBase64: false,
  });

  const contentUri = await getContentUriAsync(filePath);
  await sendSMSAsync(contacts, 'Hey, checkout this meme I found on Schmooze!', {
    attachments: {
      uri: contentUri,
      mimeType: type === 'image' ? 'image/png' : 'video/mp4',
      filename: type === 'image' ? 'SomeFileName.png' : 'SomeFileName.mp4',
    },
  });
};

const shareToFacebookStory = async ({
  url,
  type,
  isLocal,
  message,
}: ShareMethodArgs) => {
  if (isLocal) {
    const base64 = await FileSystem.readAsStringAsync(url, {
      encoding: FileSystem.EncodingType.Base64,
    });
    await Share.shareSingle({
      social: Share.Social.FACEBOOK as Social.Facebook,
      message: message ?? '',
      forceDialog: true,
      type: type === 'image' ? 'image/png' : 'video/mp4',
      url:
        type === 'image'
          ? 'data:image/png;base64,' + base64
          : 'data:video/mp4;base64,' + base64,
    });
    return;
  }

  const { base64 } = await getLocalMediaData({
    url,
    type,
    includeBase64: true,
  });
  await Share.shareSingle({
    social: Share.Social.FACEBOOK as Social.Facebook,
    forceDialog: true,
    type: type === 'image' ? 'image/png' : 'video/mp4',
    url: base64,
  });
};

const shareToInstagramDirect = async ({
  url,
  type,
  isLocal,
  shareUrl,
  message,
}: ShareMethodArgs) => {
  console.log('>>shareToInstagramDirect', {
    url,
    type,
    isLocal,
    shareUrl,
    message,
  });
  if (shareUrl) {
    const shareOptions = {
      message: `${message ?? ''}\n${encodeURI(shareUrl)}`,
      social: Share.Social.INSTAGRAM as Social.Instagram,
      type: 'text/plain',
    };

    try {
      await Share.shareSingle(shareOptions);
      return;
    } catch (error) {
      console.log('Error =>', error);
    }
  }
  if (isLocal) {
    const base64 = await FileSystem.readAsStringAsync(url, {
      encoding: 'base64',
    });
    await Share.shareSingle({
      social: Share.Social.INSTAGRAM as Social.Instagram,
      forceDialog: true,
      type: type === 'image' ? 'image/png' : 'video/mp4',

      url:
        type === 'image'
          ? 'data:image/png;base64,' + base64
          : 'data:video/mp4;base64,' + base64,
    });
    return;
  }

  await Share.shareSingle({
    social: Share.Social.INSTAGRAM as Social.Instagram,
    forceDialog: true,
    type: type === 'image' ? 'image/png' : 'video/mp4',
    url: url,
  });
};

const shareToInstagramStory = async ({
  url,
  type,
  message,
  isLocal,
  shareUrl,
  instaAppId,
}: ShareMethodArgs) => {
  if (shareUrl && message) {
    const shareOptions = {
      message: `${message ?? ''}\n${encodeURI(shareUrl)}`,
      social: Share.Social.INSTAGRAM as Social.Instagram,
      type: 'text/plain',
      appId: instaAppId,
    };
    try {
      await Share.shareSingle(shareOptions);
      return;
    } catch (error) {
      console.log('Error =>', error);
    }
  }
  if (isLocal) {
    try {
      await Share.shareSingle({
        social: Share.Social.INSTAGRAM_STORIES as Social.InstagramStories,
        appId: instaAppId ?? '',
        forceDialog: true,
        type: 'image/png',
        backgroundImage: 'file://' + url,
        message: message ?? '',
      });
      return;
    } catch (error) {
      console.error('Instagram Story Share Error (Local):', error);
      throw error;
    }
  }
  if (type === 'video') {
    try {
      const cache = await RNFetchBlob.config({
        fileCache: true,
        appendExt: 'mp4',
      }).fetch('GET', url);

      await Share.shareSingle({
        social: Share.Social.INSTAGRAM_STORIES as Social.InstagramStories,
        appId: instaAppId ?? '',
        forceDialog: true,
        backgroundVideo: 'file://' + cache.path(),
      });
    } catch (error) {
      console.error('Instagram Story Share Error (Video):', error);
      throw error;
    }
  } else {
    try {
      const { base64 } = await getLocalMediaData({
        url,
        type,
        includeBase64: true,
      });
      console.log('Media prepared for Instagram Story');
      await Share.shareSingle({
        social: Share.Social.INSTAGRAM_STORIES as Social.InstagramStories,
        appId: instaAppId ?? '',
        forceDialog: true,
        type: 'image/png',
        backgroundImage: Platform.OS === 'ios' ? url : base64,
      });
    } catch (error) {
      console.error('Instagram Story Share Error (Image):', error);
      throw error;
    }
  }
};

const shareToSnapchat = Platform.select({
  android: async ({ url, type, isLocal, message }: ShareMethodArgs) => {
    if (isLocal) {
      const base64 = await FileSystem.readAsStringAsync(url, {
        encoding: FileSystem.EncodingType.Base64,
      });
      await Share.shareSingle({
        social: Share.Social.SNAPCHAT as Social.Snapchat,
        message: message ?? '',
        forceDialog: true,
        type: type === 'image' ? 'image/png' : 'video/mp4',
        url:
          type === 'image'
            ? 'data:image/png;base64,' + base64
            : 'data:video/mp4;base64,' + base64,
      });
      return;
    }

    const { base64 } = await getLocalMediaData({
      url,
      type,
      includeBase64: true,
    });

    await Share.shareSingle({
      social: Share.Social.SNAPCHAT as Social.Snapchat,
      forceDialog: true,
      type: type === 'image' ? 'image/png' : 'video/mp4',
      url: base64,
    });
  },
  default: async ({ url, type }: ShareMethodArgs) => {
    throw new Error(`
    Sharing to Snapchat isn't supported on the platform: ${Platform.OS}.
    Data:
    - url: ${url}
    - type: ${type}
    `);
  },
});

const shareToTwitter = async ({
  url,
  type,
  isLocal,
  shareUrl,
  message,
}: ShareMethodArgs) => {
  if (shareUrl) {
    await Share.shareSingle({
      social: Share.Social.TWITTER as Social.Twitter,
      url: shareUrl,
      message: message ?? '',
    });
    return;
  }

  if (isLocal) {
    const base64 = await FileSystem.readAsStringAsync(url, {
      encoding: FileSystem.EncodingType.Base64,
    });
    await Share.shareSingle({
      social: Share.Social.TWITTER as Social.Twitter,
      forceDialog: true,
      type: type === 'image' ? 'image/png' : 'video/mp4',
      url:
        type === 'image'
          ? 'data:image/png;base64,' + base64
          : 'data:video/mp4;base64,' + base64,
    });
    return;
  }

  const { base64 } = await getLocalMediaData({
    url,
    type,
    includeBase64: true,
  });
  await Share.shareSingle({
    social: Share.Social.TWITTER as Social.Twitter,
    forceDialog: true,
    type: type === 'image' ? 'image/png' : 'video/mp4',
    url: base64,
  });
};

const shareToWhatsapp = async ({
  url,
  type,
  isLocal,
  shareUrl,
  message,
}: ShareMethodArgs) => {
  if (shareUrl) {
    await Share.shareSingle({
      social: Share.Social.WHATSAPP as Social.Whatsapp,
      message: (message ?? '') + '\n',
      url: shareUrl,
    });
    return;
  }
  if (isLocal) {
    if (Platform.OS === 'ios') {
      await Share.open({
        type: type === 'image' ? 'image/png' : 'video/mp4',
        url: 'file://' + url,
      });
    } else {
      await Share.shareSingle({
        social: Share.Social.WHATSAPP as Social.Whatsapp,
        forceDialog: true,
        type: type === 'image' ? 'image/png' : 'video/mp4',
        url: 'file://' + url,
      });
    }
    return;
  }

  const { base64 } = await getLocalMediaData({
    url,
    type,
    includeBase64: true,
  });
  if (Platform.OS === 'ios') {
    await Share.open({
      type: type === 'image' ? 'image/png' : 'video/mp4',
      url: base64,
    });
  } else {
    await Share.shareSingle({
      social: Share.Social.WHATSAPP as Social.Whatsapp,
      forceDialog: true,
      type: type === 'image' ? 'image/png' : 'video/mp4',
      url: base64,
    });
  }
};

export {
  openNativeShareSheet,
  shareAsSMS,
  shareToFacebookStory,
  shareToInstagramDirect,
  shareToInstagramStory,
  shareToSnapchat,
  shareToTwitter,
  shareToWhatsapp,
};
