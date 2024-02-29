import { ArrowIcon, Show, StyledText } from '@components';
import { colors } from '@foundation';
import { useUserDetailsQuery } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { PauseInfoModal } from '@navigation/flows/Common';
import { useState } from 'react';
import { Modal, Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';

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
            backgroundColor: colors.divider2,
            flexDirection: 'row',
            gap: 12,
            alignItems: 'center',
          }}
          onPress={() => {
            AnalyticsManager.logEvent({
              eventType: EventEnum.PreferencesScreen,
              eventName: 'Pause Account CTA',
            });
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
            <ArrowIcon color={colors.blueTypo} size={16} />
          </View>
        </Pressable>
      </Show>
      <Modal transparent animationType="fade" visible={showPauseModal}>
        <PauseInfoModal
          type={'matchPreference'}
          onDismiss={() => {
            setShowPauseModal(false);
          }}
          onPressCTAText={() => {
            setShowPauseModal(false);
          }}
        />
      </Modal>
    </>
  );
};

export default PauseCard;
