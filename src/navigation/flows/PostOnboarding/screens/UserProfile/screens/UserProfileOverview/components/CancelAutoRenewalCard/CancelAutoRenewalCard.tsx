import { StyledText } from '@components';
import { Pressable, View } from 'react-native';
import { styles } from './styles';
import type { Props } from './types';
import FastImage from '@d11/react-native-fast-image';

const CancelAutoRenewalCard = ({ onPressCancelAutoRenewal }: Props) => {
  return (
    <View style={styles.wrapper}>
      <View style={styles.content}>
        <FastImage
          resizeMode="contain"
          source={require('@images/profile-verification-screen/warning.webp')}
          style={styles.image}
        />
        <StyledText style={styles.text} variant="b2-m">
          You already have a weekly Premium subscription, cancel it before 30th
          jan, 2025 to avoid auto-renewal
        </StyledText>
      </View>
      <Pressable
        style={styles.buttonContainer}
        onPress={onPressCancelAutoRenewal}
      >
        <StyledText style={styles.buttonText}>Cancel auto-renewal</StyledText>
      </Pressable>
    </View>
  );
};

export default CancelAutoRenewalCard;
