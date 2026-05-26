import { CameraCaptureWrapper } from '@navigation/flows/Common';
import { Props } from './types';

const CameraCaptureScreen = ({ navigation, route }: Props) => {
  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) navigation.goBack();
  };
  const onCameraCapture = (uri: string) => {
    if (route.params.withCaption) {
      navigation.navigate('ChatMessages', {
        screen: 'MediaCaption',
        params: {
          localImage: uri,
          localImages: [uri],
          isViewOnce: false,
          viewOnceEnabled: route.params.viewOncePhotoEnabled,
          onSubmitCaption: (imagePath, caption, viewOnce) => {
            const finalPath =
              (Array.isArray(imagePath) ? imagePath[0] : imagePath) || '';
            route.params.callback(finalPath, caption, viewOnce);
            navigation.goBack();
          },
        },
      });
    } else {
      route.params.callback(uri);
      navigateToPrevScreen();
    }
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
