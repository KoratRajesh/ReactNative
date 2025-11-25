import { EventRegister } from 'react-native-event-listeners';
// Function to emit deep link event
export const emitDeepLink = (data) => {
  EventRegister.emit('deeplinkv2', data);
};

// Function to add deep link listener
export const addDeepLinkListener = (callback) => {
  return EventRegister.on('deeplinkv2', callback);
};

// Function to remove deep link listener
export const removeDeepLinkListener = (listenerId) => {
  return EventRegister.rm(listenerId);
};

export function getDataFromDeeplink(deeplink) {
  deeplink = `${deeplink}`;

  const result = {};
  if (!deeplink) return {};
  if (deeplink.startsWith('schmooze://')) {
    const parts = deeplink.slice('schmooze://'.length);
    const name = parts.split('?')[0];
    const params = parts.split('?')[1];
    result['name'] = name.replace(/(^\/|\/$)/g, '');
    result['data'] = {};
    result['type'] = 'deeplink';

    if (params?.length > 1) {
      const args = parts.split('?')[1].split('&');
      for (let i = 0; i < args.length; i++)
        result['data'][args[i].split('=')[0]] =
          name == 'page'
            ? decodeURIComponent(args[i].split('=')[1])
            : args[i].split('=')[1];
    }
  } else if (deeplink.toLowerCase().startsWith('http')) {
    result['type'] = 'url';
    result['url'] = deeplink;
  } else if (deeplink.toLowerCase().startsWith('mailto')) {
    result['type'] = 'mailto';
    result['url'] = deeplink;
  } else if (deeplink.toLowerCase().startsWith('tel:')) {
    result['type'] = 'tel';
    result['url'] = deeplink;
  }
  return result;
}
