import { BaseButton, BlurView, StyledText } from '@components';
import ModalWrapper from '@components/oasis/ModalWrapper';
import { Pressable, View } from 'react-native';
import { styles } from './styles';
import type { Props } from './types';

const TagMemeModal = ({ onContinue, onClose, isVisible }: Props) => {
  return (
    <ModalWrapper
      statusBarTranslucent
      transparent
      animationType="fade"
      visible={isVisible}
      onRequestClose={onClose}
    >
      <View style={styles.wrapper}>
        <Pressable style={styles.backgroundWrapper} onPress={onClose}>
          <BlurView style={styles.background} />
        </Pressable>
        <View style={styles.contentWrapper}>
          <View style={styles.alertWrapper}>
            <View style={styles.infoWrapper}>
              <StyledText variant="h3">Tag this meme</StyledText>
              <StyledText variant="b1">
                To publish this meme to memeverse, please add relevant content
                tags
              </StyledText>
            </View>
            <View style={{ marginLeft: 'auto' }}>
              <BaseButton label="Continue" size="md" onPress={onContinue} />
            </View>
          </View>
        </View>
      </View>
    </ModalWrapper>
  );
};

export default TagMemeModal;
