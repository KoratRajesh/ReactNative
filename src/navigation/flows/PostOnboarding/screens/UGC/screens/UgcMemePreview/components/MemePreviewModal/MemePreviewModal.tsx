import { useState } from 'react';
import { Modal, Pressable, View } from 'react-native';

import { colors, dimensions } from '@foundation';
import {
  DeleteIcon,
  Divider,
  LoadingModal,
  Show,
  StyledText,
} from '@components';

import styles from './styles';
import { Props } from './types';

import { PinSection } from '../../../MemeProfile/components/MemeOptions/components';
import { AnalyticsManager, EventEnum } from '@managers';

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
  const onPin = () => {
    AnalyticsManager.logEvent({
      eventName: `More options-${isPinned ? 'Unpin' : 'Pin'}`,
      eventType: EventEnum.UGCMemeExpanded,
      properties: {
        id: item.ugcMemeId,
        section: item.parentSection,
      },
    });
  };
  const openOnlyMemeverseDeleteModal = () => {};

  const onDelete = () => {
    AnalyticsManager.logEvent({
      eventName: 'More options-Delete',
      eventType: EventEnum.UGCMemeExpanded,
      properties: {
        id: item.ugcMemeId,
        section: item.parentSection,
      },
    });
    onPressDelete();
  };
  const onPrivacy = () => {
    AnalyticsManager.logEvent({
      eventName: 'More options-Privacy',
      eventType: EventEnum.UGCMemeExpanded,
      properties: {
        id: item.ugcMemeId,
        section: item.parentSection,
      },
    });
    onPressPrivacySettings();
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
              onPress={onPin}
              onClose={() => {
                onClose();
                navigateToPreviousScreen();
              }}
            >
              <View style={styles.itemWrapper}>
                <StyledText style={{ color: colors.common.black }}>
                  {pinLabel}
                </StyledText>
              </View>
            </PinSection>
            <Divider color={colors.divider.dividerWhiteDiv} />
          </>
        </Show>
        <Pressable style={styles.itemWrapper} onPress={onPrivacy}>
          <StyledText style={{ color: colors.common.black }}>
            Privacy Settings
          </StyledText>
        </Pressable>
        <Divider color={colors.divider.dividerWhiteDiv} />
        <Show when={item.isDeletable}>
          <>
            <Show when={item.parentSection.includes('memeverse')}>
              <Pressable
                style={styles.optionWrapper}
                onPress={openOnlyMemeverseDeleteModal}
              >
                <StyledText
                  style={{ color: colors.semantics.cinnamonRed }}
                  variant="b2-m"
                >
                  Remove from memeverse
                </StyledText>
                <DeleteIcon
                  color={colors.semantics.cinnamonRed}
                  size={dimensions[5]}
                  strokeWidth={2}
                />
              </Pressable>
            </Show>
            <Pressable style={styles.itemWrapper} onPress={onDelete}>
              <StyledText style={{ color: colors.semantics.cinnamonRed }}>
                Delete
              </StyledText>
            </Pressable>
          </>
        </Show>
      </View>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={isLoading}
      >
        <LoadingModal />
      </Modal>
    </View>
  );
};

export default MemePreviewModal;
