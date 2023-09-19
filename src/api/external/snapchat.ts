import Constants from 'expo-constants';

interface SnapchatEventPayload {
  timestamp: number;
  hashedEmail?: string;
  hashedPhoneNo?: string;
  eventName: string;
}

const snapchatToken = Constants.expoConfig?.extra?.snapchatToken;
const pixelId = Constants.expoConfig?.extra?.pixelId;

const sendSnapchatConversionEvent = async ({
  timestamp,
  hashedEmail,
  hashedPhoneNo,
  eventName,
}: SnapchatEventPayload) => {
  const response = await fetch(`https://tr.snapchat.com/v2/conversion`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${snapchatToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      pixel_id: pixelId,
      timestamp,
      hashed_email: hashedEmail,
      hashed_phone_number: hashedPhoneNo,
      event_conversion_type: 'MOBILE_APP',
      event_type: eventName,
    }),
  });

  return response;
};

export { sendSnapchatConversionEvent };
