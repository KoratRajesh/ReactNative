import Constants from 'expo-constants';

const sendFacebookConversionEvent = async ({
  eventName,
  hashedEmail,
  hashedPhoneNo,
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
                    },\n 
                    \n 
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
