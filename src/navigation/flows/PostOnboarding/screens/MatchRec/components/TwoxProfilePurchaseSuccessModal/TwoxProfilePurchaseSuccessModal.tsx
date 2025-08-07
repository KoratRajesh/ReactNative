import { View, Pressable } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { CrossIcon, StyledText } from '@components';
import { colors } from '@foundation';
import { Props } from './types';
import styles from './styles';
import { useFetchAvailableItems } from '@hooks';
import { useMemo } from 'react';

const TwoxProfilePurchaseSuccessModal = ({ onDismiss }: Props) => {
  const { data: availableItems } = useFetchAvailableItems();
  const totalDays = useMemo(() => {
    return availableItems?.itemsAvailable?.twoXMemes ?? 0;
  }, [availableItems?.itemsAvailable?.twoXMemes]);
  const title = `You bought 2x Memes for ${totalDays} ${
    totalDays > 1 ? 'days' : 'day'
  }`;

  const today = new Date();
  const endDateObj = new Date(today);
  endDateObj.setDate(today.getDate() + (totalDays - 1));
  const formatted = endDateObj.toLocaleDateString('en-US', {
    timeZone: 'Asia/Kolkata',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const subtitle = `Plan expires on ${formatted}`;

  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.bgWrapper} onPress={onDismiss} />
      <View style={styles.innerWrapper}>
        <Pressable
          style={{
            alignSelf: 'flex-end',
            position: 'absolute',
            top: 16,
            right: 16,
          }}
          onPress={onDismiss}
        >
          <CrossIcon
            color={colors.primary.yaleBlue}
            size={24}
            strokeWidth={1.6}
          />
        </Pressable>
        <View style={{ gap: 18 }}>
          <FastImage
            resizeMode="contain"
            source={require('@images/match-recommendation-screen/two-x-profile.webp')}
            style={styles.twoXTag}
          />
          <View style={styles.leftInfo}>
            <StyledText
              style={{ color: colors.greenShades.gShadesGreen_3 }}
              variant="b2-m"
            >{`${totalDays} ${
              totalDays > 1 ? 'days' : 'day'
            } Left`}</StyledText>
          </View>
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
