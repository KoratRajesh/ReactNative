import { BaseButton, LoadingModal, StyledText } from '@components';
import { colors } from '@foundation';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { convertBase100ToHex } from '@utils';
import { useEffect } from 'react';
import { Dimensions, Modal, Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';

const PauseInfoModal = ({ type, onDismiss, onPressCTAText }) => {
  const { data: userMedia } = useUserDetailsQuery({
    select: (data) => data.userMedia,
  });
  const { mutateAsync, isLoading } = useUserDetailsMutation();
  const { bottom } = useSafeAreaInsets();
  const onPressUnpause = async () => {
    await mutateAsync({ pauseStatus: false });
    onDismiss();
    Toast.show({
      type: 'successToast',
      text1: `Unpaused your account`,
    });
  };
  let buttonLabel = '';
  let infoText = '';
  let ctaText = '';

  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.PauseAccountPopUp,
      eventName: 'Appeared',
    });
  }, []);

  switch (type) {
    case 'matchPreference':
      buttonLabel = 'Unpause account';
      infoText =
        'Your profile is hidden as you paused your account. Unpause to start seeing matches as per your preferences.';
      ctaText = 'Keep my account paused';
      break;
    case 'purchase':
      buttonLabel = 'Unpause & continue';
      infoText =
        'Your profile is hidden from others and you cannot see new matches. To get the best out of premium features, unpause your profile.';
      ctaText = 'Keep my account paused';
      break;
    case 'editProfile':
      buttonLabel = 'Unpause account';
      infoText =
        'Your profile is hidden as you paused your account. Unpause to start seeing matches as per your preferences.';
      ctaText = 'Edit profile';
  }

  return (
    <>
      <Pressable
        style={{
          flex: 1,
          backgroundColor:
            colors._newColors.common.black + convertBase100ToHex(50),
        }}
        onPress={onDismiss}
      >
        <Modal transparent animationType="fade" visible={isLoading}>
          <LoadingModal />
        </Modal>
      </Pressable>
      <View
        style={{
          backgroundColor: colors._newColors.common.white,
          borderRadius: 20,
          left: 20,
          width: Dimensions.get('screen').width - 40,
          bottom: bottom + 20,
          position: 'absolute',
          padding: 24,
          alignContent: 'center',
          justifyContent: 'center',
          gap: 12,
          alignItems: 'center',
        }}
      >
        <View
          style={{
            alignContent: 'center',
            justifyContent: 'center',
          }}
        >
          <FastImage
            source={{
              uri: userMedia ? userMedia[0].photoUrl : '',
            }}
            style={{
              height: 124,
              width: 124,
              borderRadius: 62,
            }}
          />
          <View
            style={{
              height: 32,
              width: 32,
              borderRadius: 16,
              backgroundColor:
                colors._newColors.semantics.cosmicYellowCosmicYellow,
              position: 'absolute',
              bottom: 8,
              borderColor: colors._newColors.common.white,
              borderWidth: 2.4,
              right: 0,
              padding: 8,
            }}
          >
            <FastImage
              source={require('@images/common/pause-icon.webp')}
              style={{
                flex: 1,
              }}
            />
          </View>
        </View>
        <StyledText
          variant="h3"
          style={{
            marginTop: 12,
          }}
        >
          {`You've paused your account`}
        </StyledText>
        <StyledText
          style={{
            textAlign: 'center',
            marginBottom: 12,
          }}
        >
          {infoText}
        </StyledText>
        <View style={{ width: '100%' }}>
          <BaseButton
            label={buttonLabel}
            onPress={() => {
              AnalyticsManager.logEvent({
                eventType: EventEnum.PauseAccountPopUp,
                eventName: 'Unpause and continue',
              });
              onPressUnpause();
            }}
          />
        </View>
        <Pressable
          onPress={() => {
            AnalyticsManager.logEvent({
              eventType: EventEnum.PauseAccountPopUp,
              eventName: 'Keep account paused',
            });
            onPressCTAText();
          }}
        >
          <StyledText
            style={{
              color: colors._newColors.primary.yaleBlue,
            }}
          >
            {ctaText}
          </StyledText>
        </Pressable>
      </View>
    </>
  );
};

export default PauseInfoModal;
