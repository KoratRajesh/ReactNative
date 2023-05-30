import { useEffect } from 'react';
import * as RNUxcam from 'react-native-ux-cam';

const useUxCam = () => {
  useEffect(() => {
    RNUxcam.default.optIntoSchematicRecordings(); // Add this line to enable iOS screen recordings
    RNUxcam.default.enableAdvancedGestureRecognizers(false);
    const configuration: RNUxcam.UXCamConfiguration = {
      userAppKey: 'p7eufd3xbj3y4cf',
      enableAutomaticScreenNameTagging: false,
    };
    RNUxcam.default.startWithConfiguration(configuration);
    return () => {
      RNUxcam.default.stopSessionAndUploadData();
    };
  }, []);
};
export default useUxCam;
