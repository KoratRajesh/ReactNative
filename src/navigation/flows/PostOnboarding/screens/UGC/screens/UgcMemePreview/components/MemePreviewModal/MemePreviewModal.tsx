import { useState } from 'react';
import { Modal, Pressable, View } from 'react-native';

import { colors } from '@foundation';
import { Divider, LoadingModal, Show, StyledText } from '@components';

import styles from './styles';
import { Props } from './types';

import { PinSection } from '../../../MemeProfile/components/MemeOptions/components';

const MemePreviewModal = ({
  item,
  navigateToPreviousScreen,
  onClose,
  onDeletePress,
  onPressPrivacySettings,
}: Props) => {
  const isPinned = item.isPinned;
  const [isLoading, setIsLoading] = useState(false);
  const pinLabel = isPinned ? 'Unpin' : 'Pin';

  const onPressDelete = () => {
    onClose();
    setTimeout(() => {
      const lookupTable = {
        '1': 'profile',
        '2': 'memeverse',
        '1,2': 'profile_memeverse',
      };

      const key = item.publishSections.sort().join(',');

      onDeletePress(lookupTable[key] || '');
    }, 10);
  };
  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.backgroundWrapper} onPress={onClose} />
      <View style={styles.innerWrapper}>
        <Show when={item.parentSection === 'profile'}>
          <>
            <PinSection
              isPinned={isPinned}
              setIsLoading={setIsLoading}
              ugcMemeId={item.ugcMemeId}
              onClose={() => {
                onClose();
                navigateToPreviousScreen();
              }}
            >
              <View style={styles.itemWrapper}>
                <StyledText style={{ color: colors.black }}>
                  {pinLabel}
                </StyledText>
              </View>
            </PinSection>
            <Divider />
          </>
        </Show>
        <Pressable style={styles.itemWrapper} onPress={onPressPrivacySettings}>
          <StyledText style={{ color: colors.black }}>Privacy</StyledText>
        </Pressable>
        <Divider />
        <Pressable style={styles.itemWrapper} onPress={onPressDelete}>
          <StyledText style={{ color: colors.red }}>Delete</StyledText>
        </Pressable>
      </View>
      <Modal transparent animationType="fade" visible={isLoading}>
        <LoadingModal />
      </Modal>
    </View>
  );
};

export default MemePreviewModal;
