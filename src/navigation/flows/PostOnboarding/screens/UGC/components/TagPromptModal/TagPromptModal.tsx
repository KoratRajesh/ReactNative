import { View, Pressable } from 'react-native';
import styles from './styles';
import { Props } from './types';
import { BaseButton, StyledText } from '@components';

const TagPromptModal = ({ onClose, onSubmit }: Props) => {
  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.bgWrapper} onPress={onClose} />
      <View style={styles.innerWrapper}>
        <View style={styles.textWrapper}>
          <StyledText variant="h3">Tag this meme</StyledText>
          <StyledText>
            To publish this meme to memeverse, please add relevant content tags
          </StyledText>
        </View>
        <View style={styles.btnWrapper}>
          <BaseButton label="Continue" size="sm" onPress={onSubmit} />
        </View>
      </View>
    </View>
  );
};

export default TagPromptModal;
