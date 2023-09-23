import Constants from 'expo-constants';
import { Platform } from 'react-native';
import DeviceInfo from 'react-native-device-info';

interface SnapchatEventPayload {
  timestamp: number;
  hashedEmail?: string;
  hashedPhoneNo?: string;
  eventName: string;
  hashedName: string;
}

const snapchatToken = Constants.expoConfig?.extra?.snapchatToken;
// const pixelId = Constants.expoConfig?.extra?.pixelId;
const snapAppId = Constants.expoConfig?.extra?.snapAppId;
const sendSnapchatConversionEvent = async ({
  timestamp,
  hashedEmail,
  hashedPhoneNo,
  eventName,
  hashedName,
}: SnapchatEventPayload) => {
  const osVersion = DeviceInfo.getSystemVersion();
  console.log(snapAppId);
  const response = await fetch(`https://tr.snapchat.com/v2/conversion`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${snapchatToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      // pixel_id: pixelId,
      timestamp,
      hashed_email: hashedEmail,
      hashed_phone_number: hashedPhoneNo,
      event_conversion_type: 'MOBILE_APP',
      event_type: eventName,
      app_id:
        Platform.OS === 'android' ? 'com.schmoozeapps.schmooze' : 1551217274,
      snap_app_id: snapAppId,
      os_version: osVersion,
      hashed_first_name_sha: hashedName,
    }),
  });

  const data = await response.json();
  console.log(data);

  return response;
};

export { sendSnapchatConversionEvent };
