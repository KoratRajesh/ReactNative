import { View, Modal, Pressable } from 'react-native';
import { Image } from 'expo-image';
import { BlurView, StyledText, TextButton } from '@components';

import { styles } from './styles';
import type { Props } from './types';

const DeleteMemeModal = ({
  isVisible,
  onClose,
  deleteMeme,
  isLoading,
}: Props) => {
  return (
    <Modal transparent visible={isVisible} onRequestClose={onClose}>
      <View style={styles.wrapper}>
        <Pressable style={styles.backgroundWrapper} onPress={onClose}>
          <BlurView style={styles.background} />
        </Pressable>
        <View style={styles.carouselWrapper}>
          <View style={styles.alertWrapper}>
            <StyledText>Delete meme?</StyledText>
            <View style={styles.dustbinView}>
              <Image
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
                onPress={onClose}
              />
              <TextButton
                colorScheme="red"
                isDisabled={isLoading}
                label="Delete"
                onPress={deleteMeme}
              />
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default DeleteMemeModal;
