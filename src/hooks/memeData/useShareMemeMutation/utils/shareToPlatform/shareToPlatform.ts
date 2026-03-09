import * as FileSystem from 'expo-file-system';
import { convertToProxy } from '@utils';

import { SMSShareMethodArgs, ShareMethodArgs } from './types';
import Share, { Social } from 'react-native-share';

import { Platform } from 'react-native';
import { getContentUriAsync } from 'expo-file-system';
import { getLocalMediaData } from '@utils';
import { sendSMSAsync } from 'expo-sms';
import { SaveFormat, manipulateAsync } from 'expo-image-manipulator';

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
}: ShareMethodArgs) => {
  if (type === 'video') {
    let localPath: string;
    if (isLocal) {
      localPath = url.startsWith('file://') ? url : `file://${url}`;
    } else {
      const cachePath = `${
        FileSystem.cacheDirectory
      }facebook_story_${Date.now()}.mp4`;
      const result = await FileSystem.downloadAsync(url, cachePath);
      localPath = result.uri;
    }
    await Share.shareSingle({
      social: Share.Social.FACEBOOK_STORIES as Social.FacebookStories,
      appId: '',
      backgroundVideo: localPath,
    });
  } else {
    const cachePath = `${
      FileSystem.cacheDirectory
    }facebook_story_${Date.now()}.png`;
    if (isLocal) {
      await FileSystem.copyAsync({
        from: url.startsWith('file://') ? url : `file://${url}`,
        to: cachePath,
      });
    } else {
      await FileSystem.downloadAsync(url, cachePath);
    }

    let backgroundImage: string;
    if (Platform.OS === 'android') {
      backgroundImage = cachePath;
    } else {
      const base64 = await FileSystem.readAsStringAsync(cachePath, {
        encoding: FileSystem.EncodingType.Base64,
      });
      backgroundImage = 'data:image/png;base64,' + base64;
    }
    await Share.shareSingle({
      social: Share.Social.FACEBOOK_STORIES as Social.FacebookStories,
      appId: '',
      backgroundImage,
    });
  }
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
      const localPath = await convertToProxy(url);
      await Share.shareSingle({
        social: Share.Social.INSTAGRAM_STORIES as Social.InstagramStories,
        appId: instaAppId ?? '',
        forceDialog: true,
        backgroundVideo: localPath,
      });
    } catch (error) {
      console.error('Instagram Story Share Error (Video):', error);
      throw error;
    }
  } else {
    try {
      const _filePath = await manipulateAsync(url, [], {
        format: SaveFormat.JPEG,
      });
      await Share.shareSingle({
        social: Share.Social.INSTAGRAM_STORIES as Social.InstagramStories,
        appId: instaAppId ?? '',
        forceDialog: true,
        type: 'image/png',
        backgroundImage: _filePath.uri,
      });
    } catch (error) {
      console.error('Instagram Story Share Error (Image):', error);
      throw error;
    }
  }
};

const shareToSnapchat = Platform.select({
  android: async ({
    url,
    type,
    isLocal,
    message,
    shareUrl,
  }: ShareMethodArgs) => {
    const fileName = `snapchat_share_${Date.now()}.${
      type === 'image' ? 'png' : 'mp4'
    }`;
    const cachePath = `${FileSystem.cacheDirectory}${fileName}`;

    let localUri = '';
    if (isLocal) {
      await FileSystem.copyAsync({
        from: url.startsWith('file://') ? url : `file://${url}`,
        to: cachePath,
      });
      localUri = cachePath;
    } else {
      const downloadResult = await FileSystem.downloadAsync(url, cachePath);
      localUri = downloadResult.uri;
    }

    await Share.shareSingle({
      social: Share.Social.SNAPCHAT as Social.Snapchat,
      message: `${message ?? ''}${shareUrl ? '\n' + shareUrl : ''}`,
      forceDialog: true,
      type: type === 'image' ? 'image/png' : 'video/mp4',
      url: localUri,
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
