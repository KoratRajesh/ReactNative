import { CameraCaptureWrapper } from '@navigation/flows/Common';
import { Props } from './types';

const CameraCaptureScreen = ({ navigation, route }: Props) => {
  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) navigation.goBack();
  };
  const onCameraCapture = (uri: string) => {
    route.params.callback(uri);
    navigateToPrevScreen();
  };
  return (
    <CameraCaptureWrapper
      compress={route.params.compress}
      navigateToPrevScreen={navigateToPrevScreen}
      onTakePhoto={onCameraCapture}
    />
  );
};

export default CameraCaptureScreen;
