// eslint-disable-next-line @typescript-eslint/no-explicit-var-requires
const EventRegister = require('react-native-event-listeners').EventRegister;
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

