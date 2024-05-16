import { BaseButton, StyledText } from '@components';
import { colors } from '@foundation';
import { Pressable } from 'react-native';
import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import styles from './styles';

const InvitePreviewModal = ({ onPress }) => {
  const { bottom } = useSafeAreaInsets();
  return (
    <Pressable style={styles.wrapper} onPress={onPress}>
      <View
        style={[
          styles.innerWrapper,
          {
            bottom: 20 + bottom,
          },
        ]}
      >
        <FastImage
          resizeMode="contain"
          source={require('@images/invite-crush/invite-preview.webp')}
          style={styles.imageWrapper}
        />
        <StyledText
          style={{
            textAlign: 'center',
            color: colors._newColors.typography.onyx,
          }}
        >
          Your crush will get a message from Schmooze on the contact number you
          share with us!
        </StyledText>
        <BaseButton label="Ok, got it" size="lg" onPress={onPress} />
      </View>
    </Pressable>
  );
};

export default InvitePreviewModal;
