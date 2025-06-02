import { AnalyticsManager, EventEnum } from '@managers';
import { AppState, Modal, View } from 'react-native';
import {
  BackWithShaftIcon,
  BaseButton,
  BottomSheetProvider,
  LoadingModal,
  OutlinedText,
  ScreenFrame,
  StyledText,
  TopNavIconButton,
} from '@components';
import { Camera, useCameraDevice } from 'react-native-vision-camera';
import { LivenessView, PhotoSensitivityInfo } from './components';
import {
  RekogSessionIdData,
  useFetchRekogSession,
  useRekogResultsMutation,
} from '@hooks';
import { useCallback, useEffect, useState } from 'react';

import FastImage from '@d11/react-native-fast-image';
import { Props } from './types';
import { QueryKeyGenerator } from '@utils';
import { dimensions } from '@foundation';
import styles from './styles';
import { useQueryClient } from '@providers';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const RekogVerification = ({ navigation }: Props) => {
  const queryClient = useQueryClient();
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState('');
  const device = useCameraDevice('front');

  const { refetch: fetchSessionId } = useFetchRekogSession({
    enabled: false,
  });
  const { mutate } = useRekogResultsMutation({
    onSuccess: () => {
      setIsLoading(false);
      navigation.navigate('UserProfile', {
        screen: 'UserProfileEdit',
        params: { incognitoStatus: false, openCompletetionModal: false },
      });
      resetSession();
    },
  });

  const navigateToPreviousScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };
  const resetSession = useCallback(() => {
    queryClient.setQueryData(
      QueryKeyGenerator.RekogSessionId(),
      (prev: RekogSessionIdData) => {
        return {
          ...prev,
          sessionId: '',
        };
      }
    );
  }, [queryClient]);

  const { top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingTop: Math.max(top, dimensions[12]),
  };

  const fetchResults = useCallback(
    async (error?: string) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.VerificationScreen,
        eventName: 'Verification Completed',
        properties: {
          success: !error,
          sessionId,
          error,
        },
      });
      setSessionId('');
      setIsLoading(true);
      mutate({ errorText: error, sessionId });
    },
    [mutate, sessionId]
  );

  const onPress = async () => {
    AnalyticsManager.logEvent({
      eventName: 'Start Verification',
      eventType: EventEnum.VerificationScreen,
    });
    const { data } = await fetchSessionId();
    if (!data) return;
    setSessionId(data.sessionId);
  };

  const livenessViewEnabled = sessionId.length > 0;

  useEffect(() => {
    const navListener = navigation.addListener('beforeRemove', (e) => {
      if (e.data.action.type === 'GO_BACK' && sessionId.length > 0) {
        fetchResults('User pressed back button');
      }
    });
    const appListener = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'background' && sessionId.length > 0) {
        fetchResults('User sent app to background');
      }
    });
    return () => {
      navListener();
      appListener.remove();
    };
  }, [navigation, fetchResults, sessionId]);

  return (
    <BottomSheetProvider>
      <ScreenFrame>
        <View style={styles.insideWrapper}>
          {!livenessViewEnabled ? (
            <View style={styles.fallbackView}>
              <View style={[styles.wrapper, wrapperStyle]}>
                <View style={styles.header}>
                  <TopNavIconButton
                    icon={<BackWithShaftIcon size={dimensions[5]} />}
                    onPress={navigateToPreviousScreen}
                  />
                  <OutlinedText>Photo Verification</OutlinedText>
                </View>
                <View style={styles.innerWrapper}>
                  <View style={styles.infoHeader}>
                    <View style={styles.infoHeaderInside}>
                      <StyledText style={styles.infoText} variant="h3">
                        Center your face
                      </StyledText>
                    </View>
                    <FastImage
                      resizeMode="contain"
                      source={require('@assets/images/common/tooltip-green.webp')}
                      style={styles.tooltipIcon}
                    />
                  </View>
                  <View style={styles.cameraView}>
                    {device ? (
                      <Camera isActive device={device} style={styles.camera} />
                    ) : null}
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
              handleError={(error) => fetchResults(error)}
              handleSuccess={() => fetchResults()}
              sessionId={sessionId}
            />
          )}
        </View>
      </ScreenFrame>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={isLoading}
      >
        <LoadingModal />
      </Modal>
    </BottomSheetProvider>
  );
};

export default RekogVerification;
