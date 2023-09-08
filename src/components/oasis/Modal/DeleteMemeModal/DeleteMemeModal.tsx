import { View, Modal, Pressable } from 'react-native';
import FastImage from 'react-native-fast-image';
import { BlurView, StyledText, TextButton } from '@components';

import { styles } from './styles';
import type { Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';

const DeleteMemeModal = ({
  id,
  isVisible,
  onClose,
  deleteMeme,
  isLoading,
}: Props) => {
  const onPressCancel = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.UGCDeletePopup,
      eventName: 'Cancel Button',
      properties: { ugcMemeId: id },
    }).then(() => onClose());
  };

  const onPressDelete = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.UGCDeletePopup,
      eventName: 'Delete Button',
      properties: { ugcMemeId: id },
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
            <StyledText>Delete meme?</StyledText>
            <View style={styles.dustbinView}>
              <FastImage
                source={require('@images/common/dustbin.webp')}
                style={styles.dustbin}
              />
              <StyledText style={styles.deleteText} variant="b1">
                It will be permanently removed from the memeverse. You won’t be
                able to publish it again.
              </StyledText>
            </View>
            <View style={styles.buttons}>
              <TextButton
                colorScheme="black"
                label="Cancel"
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
