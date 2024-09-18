import { Modal, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Camera, CameraType } from 'react-native-camera-kit';
import { useState } from 'react';

import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import {
  RekogSessionIdData,
  useFetchRekogResults,
  useFetchRekogSession,
} from '@hooks';
import {
  BackWithShaftIcon,
  BaseButton,
  BottomSheetProvider,
  LoadingModal,
  OutlinedText,
  ScreenFrame,
  Tooltip,
  TopNavIconButton,
} from '@components';
import { dimensions } from '@foundation';

import { LivenessView, PhotoSensitivityInfo } from './components';

import styles from './styles';
import { Props } from './types';

const RekogVerification = ({ navigation }: Props) => {
  const queryClient = useQueryClient();
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState('');

  const { refetch: fetchSessionId } = useFetchRekogSession({
    enabled: false,
  });
  const { refetch: fetchSessionResults } = useFetchRekogResults({
    enabled: false,
    sessionId: sessionId ?? '',
  });

  const navigateToPreviousScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };
  const resetSession = (goBack = false) => {
    queryClient.setQueryData(
      QueryKeyGenerator.RekogSessionId(),
      (prev: RekogSessionIdData) => {
        return {
          ...prev,
          sessionId: '',
        };
      }
    );
    if (navigation.canGoBack() && goBack) {
      navigation.goBack();
    }
  };

  const { top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingTop: Math.max(top, dimensions[12]),
  };

  const fetchResults = async () => {
    setIsLoading(true);
    await fetchSessionResults();
    setIsLoading(false);
    navigation.navigate('UserProfile', {
      screen: 'UserProfileEdit',
      params: { incognitoStatus: false, openCompletetionModal: false },
    });
    resetSession(false);
  };

  const handleError = (error: string) => {
    console.log(error);
    fetchResults();
    resetSession(true);
  };

  const onPress = async () => {
    const { data } = await fetchSessionId();
    console.log(data);
    if (!data) return;
    setSessionId(data.sessionId);
  };

  const livenessViewEnabled = sessionId.length > 0;
  // console.log('livenessViewEnabled', sessionId);

  return (
    <BottomSheetProvider>
      <ScreenFrame>
        <View style={{ flex: 1 }}>
          {!livenessViewEnabled ? (
            <View style={{ flex: 1 }}>
              <View style={[styles.wrapper, wrapperStyle]}>
                <View style={styles.header}>
                  <TopNavIconButton
                    colorScheme="white"
                    icon={<BackWithShaftIcon size={dimensions[4]} />}
                    size="md"
                    onPress={navigateToPreviousScreen}
                  />
                  <OutlinedText>Photo Verification</OutlinedText>
                </View>
                <View style={styles.innerWrapper}>
                  <View>
                    <Tooltip
                      colorScheme="green"
                      label="Center your face"
                      size="lg"
                      tipXOffset={75}
                    />
                  </View>
                  <View style={styles.cameraView}>
                    <Camera
                      cameraType={CameraType.Front}
                      resizeMode="cover"
                      style={styles.camera}
                    />
                  </View>
                </View>
                <PhotoSensitivityInfo />
              </View>
              <View style={styles.buttonWrapper}>
                <BaseButton label={`Start Verification`} onPress={onPress} />
              </View>
            </View>
          ) : (
            <LivenessView
              handleError={(error) => handleError(error)}
              handleSuccess={() => fetchResults()}
              sessionId={sessionId}
            />
          )}
        </View>
      </ScreenFrame>
      <Modal transparent animationType="fade" visible={isLoading}>
        <LoadingModal />
      </Modal>
    </BottomSheetProvider>
  );
};

export default RekogVerification;
