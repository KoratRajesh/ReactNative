import * as Crypto from 'expo-crypto';

import DeviceInfo from 'react-native-device-info';
import { Platform } from 'react-native';

const sendFacebookConversionEvent = async ({
  eventName,
  hashedEmail,
  hashedPhoneNo,
  hashedName,
  hashedGender,
  fbAccessToken,
  revenue,
}: {
  eventName: string;
  hashedEmail: string;
  hashedPhoneNo: string;
  hashedName: string;
  hashedGender: string;
  fbAccessToken: string;
  revenue?: number;
}) => {
  const formData = new FormData();
  const phArray = [] as string[];
  if (hashedPhoneNo) {
    phArray.push('"' + hashedPhoneNo + '"');
  }
  const phString = phArray.join(',');
  const emArray = [] as string[];
  if (hashedEmail) {
    emArray.push('"' + hashedEmail + '"');
  }

  const timestampInSeconds = Math.floor(new Date().getTime() / 1000);
  const emString = emArray.join(',');

  const osVersion = DeviceInfo.getSystemVersion();
  const carrier = await DeviceInfo.getCarrier();
  const deviceId = DeviceInfo.getDeviceId();

  const eventId = Crypto.randomUUID();

  formData.append(
    'data',
    `[\n      
        {\n         
        "event_name": "${eventName}",\n     
         "event_id": "${eventId}",\n
           \n         
           "event_time": "${timestampInSeconds}",
           \n      
            "user_data": {\n           
                "em": [\n             
                   ${emString}         
                ],\n 
                "ph": [\n 
                    ${phString}
                    ],\n 
                    "fn":"${hashedName}"\n,
                    "ge":"${hashedGender}"\n             
                    },\n 
                    ${
                      revenue
                        ? `              "custom_data": {\n
                      "currency": "INR",\n
                      "value": ${revenue}\n
                      },\n`
                        : ''
                    }\n
            "app_data":{\n
              "advertiser_tracking_enabled":"1",\n
                    "application_tracking_enabled":"1",\n
                    "extinfo":[
                      "${Platform.OS === 'android' ? 'a2' : 'i2'}",\n
                      "${
                        Platform.OS === 'android'
                          ? 'com.schmoozeapps.schmooze'
                          : 'com.schmoozeapps.v1'
                      }",\n
                      "${Platform.Version}",\n
                      "Version ${Platform.Version}",\n
                      "${osVersion}",\n
                      "${deviceId}",\n
                      "en_IN",\n
                      "GMT+5:30",\n
                      "${carrier}",\n
                      "",\n
                      "",\n
                      "",\n
                      "",\n
                      "",\n
                      "",\n
                      "India/Kolkata"\n
                    ]
                  },
                    "action_source": "app"\n 
                }\n
            ]`
  );

  //   formData.append(
  //     'data',
  //     '[' +
  //       `
  // {
  //     "event_name": ${eventName},
  //     "event_time": ${Date.now()},
  //     "user_data": {

  //         "ph": [${phString}],
  //     },
  //     "action_source":"app"
  // }
  //     ]`
  //   );

  formData.append('access_token', fbAccessToken);

  const requestOptions = {
    method: 'POST',
    body: formData,
  };

  const response = await fetch(
    'https://graph.facebook.com/v18.0/745313447358426/events',
    requestOptions
  );

  return response;
};

const nonLoggedInFacebookEvent = async ({ eventName }) => {
  const fbAccessToken =
    'EAAhsO9CmEB8BO5EqGgOakK066rVJ44nLSxcyeZAJYILEFhg5lX0Tuat212DBeGnW0r3KSFm87RE2ZCJYX90kwIs7yOUZB5iXLvZCImOOxIll5z5sFbX6yI3QSnKWAcuVNkp7mfG3ncaUebzRJLEzo56Q6NIE0XqoICIHpx16fesBkPqXKWFPYClCIxVguZAetYwZDZD';
  const hashedEmail = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    ''
  );
  const hashedPhoneNo = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    ''
  );
  const hashedName = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    ''
  );
  const hashedGender = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    ''
  );
  await sendFacebookConversionEvent({
    eventName,
    hashedEmail,
    hashedPhoneNo,
    hashedName,
    hashedGender,
    fbAccessToken,
  });
};

const getInstagramMedia = async ({
  accessToken,
  pageCursor,
}: {
  accessToken: string;
  pageCursor?: string;
}) => {
  const response = await fetch(
    `https://graph.instagram.com/me/media?fields=id,media_url,media_type&access_token=${accessToken}&limit=15` +
      (pageCursor ? `&after=${pageCursor}` : '')
  );
  const data: InstagramMediaRawResponse = await response.json();

  return data;
};

interface InstagramMediaRawResponse {
  data: InstagramMediaItem[];
  paging: {
    cursors: {
      before: string;
      after: string;
    };
    next: string;
  };
}

interface InstagramMediaItem {
  id: string;
  media_url: string;
  media_type: string;
}

export {
  sendFacebookConversionEvent,
  getInstagramMedia,
  nonLoggedInFacebookEvent,
};
