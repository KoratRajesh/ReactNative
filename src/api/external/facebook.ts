import Constants from 'expo-constants';
import { Platform } from 'react-native';

import DeviceInfo from 'react-native-device-info';
const sendFacebookConversionEvent = async ({
  eventName,
  hashedEmail,
  hashedPhoneNo,
  hashedName,
  hashedGender,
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

  const fbAccessToken = Constants.expoConfig?.extra?.fbAccessToken;

  const timestampInSeconds = Math.floor(new Date().getTime() / 1000);
  const emString = emArray.join(',');

  const osVersion = DeviceInfo.getSystemVersion();
  const carrier = await DeviceInfo.getCarrier();
  const deviceId = DeviceInfo.getDeviceId();

  formData.append(
    'data',
    `[\n      
        {\n         
        "event_name": "${eventName}",\n     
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

  const data = await response.json();
  console.log('data', data);

  return response;
};

export { sendFacebookConversionEvent };
