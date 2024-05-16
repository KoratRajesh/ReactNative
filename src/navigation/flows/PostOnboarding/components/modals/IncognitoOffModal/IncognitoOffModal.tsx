import { View, Pressable } from 'react-native';
import styles from './styles';
import { Props } from './types';
import FastImage from 'react-native-fast-image';
import { BaseButton, StyledText } from '@components';
import { colors } from '@foundation';

const IncognitoOffModal = ({ onClose }: Props) => {
  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.backgroundWrapper} onPress={onClose} />
      <View style={styles.modalView}>
        <FastImage
          resizeMode="cover"
          source={require('@images/incognito/incognitoBlur.webp')}
          style={styles.image}
        />
        <View style={styles.textView}>
          <StyledText style={styles.text} variant="h3">
            Nice, you’re no longer Incognito!
          </StyledText>
          <StyledText
            style={[styles.text, { color: colors._newColors.typography.onyx }]}
          >
            This increases your chances of getting matches as other people can
            also see and Schmooze you first.
          </StyledText>
        </View>
        <View style={{ paddingHorizontal: 20 }}>
          <BaseButton label="OK, got it!" onPress={onClose} />
        </View>
      </View>
    </View>
  );
};

export default IncognitoOffModal;
