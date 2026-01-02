import { ArrowIcon, Show, StyledText } from '@components';
import ModalWrapper from '@components/oasis/ModalWrapper';
import FastImage from '@d11/react-native-fast-image';
import { colors } from '@foundation';
import { useUserDetailsQuery } from '@hooks';
import { PauseInfoModal } from '@navigation/flows/Common';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

const PauseCard = () => {
  const { data } = useUserDetailsQuery({});

  const [showPauseModal, setShowPauseModal] = useState(false);
  return (
    <>
      <Show when={!!data?.pauseStatus}>
        <Pressable
          style={{
            padding: 8,
            borderRadius: 12,
            backgroundColor: colors.background.arcticBlue,
            flexDirection: 'row',
            gap: 12,
            alignItems: 'center',
          }}
          onPress={() => {
            // AnalyticsManager.logEvent({
            //   eventType: EventEnum.PreferencesScreen,
            //   eventName: 'Pause Account CTA',
            // });
            setShowPauseModal(true);
          }}
        >
          <FastImage
            source={{
              uri:
                data?.userMedia && data.userMedia.length > 0
                  ? data.userMedia[0].photoUrl
                  : '',
            }}
            style={{
              height: 40,
              width: 40,
              borderRadius: 20,
            }}
          />
          <StyledText>{`You've paused your account`}</StyledText>

          <View
            style={{
              position: 'absolute',
              right: 12,
            }}
          >
            <ArrowIcon color={colors.primary.yaleBlue} size={16} />
          </View>
        </Pressable>
      </Show>
      <ModalWrapper transparent animationType="fade" visible={showPauseModal}>
        <PauseInfoModal
          type={'matchPreference'}
          onDismiss={() => {
            setShowPauseModal(false);
          }}
          onPressCTAText={() => {
            setShowPauseModal(false);
          }}
        />
      </ModalWrapper>
    </>
  );
};

export default PauseCard;
