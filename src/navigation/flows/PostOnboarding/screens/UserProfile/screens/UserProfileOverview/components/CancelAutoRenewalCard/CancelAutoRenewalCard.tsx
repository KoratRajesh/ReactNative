import { StyledText } from '@components';
import { Pressable, View } from 'react-native';
import { styles } from './styles';
import type { Props } from './types';
import FastImage from '@d11/react-native-fast-image';

const CancelAutoRenewalCard = ({
  onPressCancelAutoRenewal,
  endDate = '',
  groupType = 'SUBSCRIPTION',
  subscriptionName = '',
}: Props) => {
  const premium =
    groupType === 'SUBSCRIPTION_VIP'
      ? 'Premium Max  '
      : groupType === 'SUBSCRIPTION_PLUS'
      ? 'Premium Pro'
      : 'Premium Lite';
  const infoText = `You already have a ${subscriptionName?.toLocaleLowerCase()} ${premium} subscription, cancel it before ${endDate} to avoid auto-renewal`;
  return (
    <View style={styles.wrapper}>
      <View style={styles.content}>
        <FastImage
          resizeMode="contain"
          source={require('@images/profile-verification-screen/warning.webp')}
          style={styles.image}
        />
        <StyledText style={styles.text} variant="b2-m">
          {infoText}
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
