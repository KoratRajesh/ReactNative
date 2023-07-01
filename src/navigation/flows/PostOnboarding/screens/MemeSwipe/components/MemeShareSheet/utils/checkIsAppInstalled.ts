import { Linking, Platform } from 'react-native';
import Share from 'react-native-share';

import { SHAREABLE_PLATFORM_LIST } from '@hooks';

const checkIsAppInstalled = async (
  platform: typeof SHAREABLE_PLATFORM_LIST[number],
  isVideo: boolean
) => {
  if (platform.name === 'Text') {
    return false;
  }

  if (platform.name === 'Others') {
    return true;
  }

  // Sharing videos does not work with Twitter.
  if (platform.name === 'Twitter' && isVideo) {
    return false;
  }

  const isValidPackage = platform.packageName.startsWith('com.');
  if (!isValidPackage) {
    return false;
  }

  try {
    if (Platform.OS === 'android') {
      const { isInstalled } = await Share.isPackageInstalled(
        platform.packageName
      );
      return isInstalled;
    } else {
      // Snapchat and acebook
      if (platform.id === 5 || platform.id == 2) {
        return false;
      }

      const appUrlScheme = `${platform.iosPackageName}://`;
      const isSchemeSupported̉ = await Linking.canOpenURL(appUrlScheme);
      return isSchemeSupported̉;
    }
  } catch (e) {
    return false;
  }
};

export default checkIsAppInstalled;
