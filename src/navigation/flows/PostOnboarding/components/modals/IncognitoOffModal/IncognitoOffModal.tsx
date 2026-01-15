import { View, Pressable } from 'react-native';
import styles from './styles';
import { Props } from './types';
import { PrimaryButton, StyledText } from '@components';

const IncognitoOffModal = ({ onClose }: Props) => {
  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.backgroundWrapper} onPress={onClose} />
      <View style={styles.modalView}>
        <View style={styles.textView}>
          <StyledText style={styles.title} variant="h3">
            Incognito Mode is Off
          </StyledText>
          <StyledText style={styles.subtitle}>
            People can now discover your profile and Schmooze you first!
          </StyledText>
        </View>
        <PrimaryButton label="Ok, got it" size="lg" onPress={onClose} />
      </View>
    </View>
  );
};

export default IncognitoOffModal;
