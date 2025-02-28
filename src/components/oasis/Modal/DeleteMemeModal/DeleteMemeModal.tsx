import { View, Modal, Pressable } from 'react-native';
import FastImage from 'react-native-fast-image';
import { BlurView, StyledText, TextButton } from '@components';
import { AnalyticsManager, EventEnum } from '@managers';

import { styles } from './styles';
import type { Props } from './types';

export const textMapping = {
  profile: {
    title:
      'It will be permanently removed from your profile and cannot be restored.',
    secondaryButton: 'Cancel',
  },
  memeverse: {
    title:
      'It will be permanently removed from memeverse. It cannot be published again.',
    secondaryButton: 'Cancel',
  },
  profile_only_del: {
    title:
      'It will be removed from your profile, you can change this later in privacy settings.',
    secondaryButton: 'Cancel',
  },
  memeverse_only_del: {
    title:
      'It will be removed from memeverse, you can change this later in privacy settings.',
    secondaryButton: 'Cancel',
  },
  profile_memeverse: {
    title:
      'It will be permanently removed from your memes and cannot be published again.',
    secondaryButton: 'Cancel',
  },
  deselect_both: {
    title:
      'You cannot deselect both options. Please delete the meme if required.',
    secondaryButton: 'Cancel',
  },
};

const getDeleteText = (type: string) => {
  return textMapping[type in textMapping ? type : 'memeverse']['title'] ?? '';
};

const getTitleText = (type: string) => {
  return type === 'deselect_both'
    ? 'Then delete this meme'
    : 'Delete this meme?';
};

const DeleteMemeModal = ({
  ids,
  isVisible,
  onClose,
  deleteMeme,
  isLoading,
  textKey,
  onCancel,
}: Props) => {
  const textKeyToMap = textKey in textMapping ? textKey : 'memeverse';
  const onPressCancel = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.UGCDeletePopup,
      eventName: 'Cancel Button',
      properties: { ugcMemeIds: ids },
    }).then(() => {
      if (onCancel) {
        onCancel();
      }
      onClose();
    });
  };

  const onPressDelete = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.UGCDeletePopup,
      eventName: 'Delete Button',
      properties: { ugcMemeIds: ids },
    }).then(() => deleteMeme());
  };

  return (
    <Modal
      transparent
      animationType="fade"
      visible={isVisible}
      onRequestClose={onClose}
    >
      <View style={styles.wrapper}>
        <Pressable style={styles.backgroundWrapper} onPress={onClose}>
          <BlurView style={styles.background} />
        </Pressable>
        <View style={styles.carouselWrapper}>
          <View style={styles.alertWrapper}>
            <StyledText variant="h3">
              {getTitleText(textKeyToMap ?? 'memeverse')}
            </StyledText>
            <View style={styles.dustbinView}>
              <FastImage
                source={require('@images/common/dustbin.webp')}
                style={styles.dustbin}
              />
              <StyledText style={styles.deleteText} variant="b1">
                {getDeleteText(textKeyToMap ?? 'memeverse')}
              </StyledText>
            </View>
            <View style={styles.buttons}>
              <TextButton
                colorScheme="blue"
                label={textMapping[textKeyToMap ?? 'memeverse'].secondaryButton}
                onPress={onPressCancel}
              />
              <TextButton
                colorScheme="red"
                isDisabled={isLoading}
                label="Delete"
                onPress={onPressDelete}
              />
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default DeleteMemeModal;
