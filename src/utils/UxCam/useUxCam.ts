import { Platform } from 'expo-modules-core';
import { useEffect } from 'react';
import * as RNUxcam from 'react-native-ux-cam';

const useUxCam = () => {
  useEffect(() => {
    console.log('useUxCam');

    RNUxcam.default.optIntoSchematicRecordings(); // Add this line to enable iOS screen recordings
    const configuration: RNUxcam.UXCamConfiguration = {
      userAppKey: 'p7eufd3xbj3y4cf',
      enableAutomaticScreenNameTagging: false,
    };
    if (Platform.OS == 'ios') {
      RNUxcam.default.enableAdvancedGestureRecognizers(false);
    }
    RNUxcam.default.startWithConfiguration(configuration);
    return () => {
      RNUxcam.default.stopSessionAndUploadData();
    };
  }, []);
};
export default useUxCam;
