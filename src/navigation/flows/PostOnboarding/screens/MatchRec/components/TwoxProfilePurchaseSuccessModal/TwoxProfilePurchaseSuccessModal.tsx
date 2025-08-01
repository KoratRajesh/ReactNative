import { View, Pressable } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { CrossIcon, StyledText } from '@components';
import { colors } from '@foundation';
import { Props } from './types';
import styles from './styles';

const TwoxProfilePurchaseSuccessModal = ({
  leftCount,
  days,
  endDate,
  onDismiss,
}: Props) => {
  const title = `You bought 2x Memes for ${days} days`;
  const subtitle = `Plan expires on ${endDate}`;

  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.bgWrapper} onPress={onDismiss} />
      <View style={styles.innerWrapper}>
        <Pressable onPress={onDismiss}>
          <CrossIcon color={colors.primary.yaleBlue} size={20} />
        </Pressable>
        <FastImage
          resizeMode="contain"
          source={require('@images/match-recommendation-screen/two-x-profile.webp')}
          style={styles.twoXTag}
        />
        <View style={styles.leftInfo}>
          <StyledText
            style={{ color: colors.greenShades.gShadesGreen_3 }}
            variant="b2-m"
          >{`${leftCount} Left`}</StyledText>
        </View>
        <View style={styles.infoView}>
          <StyledText
            variant="h3"
            style={{
              color: colors.typography.vampireBlack,
              textAlign: 'center',
            }}
          >
            {title}
          </StyledText>
          <StyledText
            style={{
              color: colors.typography.onyx,
              textAlign: 'center',
            }}
          >
            {subtitle}
          </StyledText>
        </View>
      </View>
    </View>
  );
};

export default TwoxProfilePurchaseSuccessModal;
