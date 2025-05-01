import { useEffect } from 'react';
import { useIsFocused } from '@react-navigation/native';
// import {
//   enableSecureView,
//   disableSecureView,
//   forbidAndroidShare,
//   allowAndroidShare,
// } from 'react-native-prevent-screenshot-ios-android'; //TOOD add a replacement for this
import { Platform } from 'react-native';

const useScreenCapture = () => {
  const isFocused = useIsFocused();
  const {
      enableSecureView=()=>{},
      disableSecureView=()=>{},
      forbidAndroidShare=()=>{},
      allowAndroidShare=()=>{},
    } = {}
  useEffect(() => {
    const activate = async () => {
      if (Platform.OS === 'android') {
        forbidAndroidShare(); //This function blocks the Screen share/Recording and taking screenshot for android devices.
      }
      if (Platform.OS == 'ios') {
        enableSecureView(); //This function blocks the Screen share/Recording and taking screenshot for iOS devices.
      }
    };

    const deactivate = async () => {
      if (Platform.OS === 'android') {
        allowAndroidShare(); //This function allows to provide back the Screen share/Recording and screenshot functionality for android devices
      }
      if (Platform.OS == 'ios') {
        disableSecureView(); //This function allows to provide back the Screen share/Recording and screenshot functionality for iOS devices
      }
    };

    if (isFocused) {
      activate();
    } else {
      deactivate();
    }

    // Clean up when the component unmounts or loses focus
    return () => {
      deactivate();
    };
  }, [isFocused]);
};

export default useScreenCapture;
