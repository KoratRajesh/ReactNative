import WebEngage from 'react-native-webengage';

class WebEngageManager {
  static initialize = () => {
    WebEngage.engage();
  };
}
export default WebEngageManager;
