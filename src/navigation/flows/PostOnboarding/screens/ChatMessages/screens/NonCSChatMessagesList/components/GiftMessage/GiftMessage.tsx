import { View } from 'react-native';
import styles from './styles';
import AnimatedLottieView from 'lottie-react-native';
import { StyledText } from '@components';
import { colors } from '@foundation';
import { useAppAssets } from '@hooks';
import { useEffect } from 'react';
import { AnalyticsManager, EventEnum } from '@managers';
const GiftMessage = () => {
  const { data: floating_gift = '' } = useAppAssets({
    select: (data) => data.lotties.floating_gift,
  });
  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.AIGiftOption,
      eventName: 'Floating option appeared',
    });
  }, []);
  return (
    <View style={styles.wrapper}>
      <View style={styles.row}>
        <AnimatedLottieView
          autoPlay
          resizeMode="contain"
          source={{ uri: floating_gift }}
          style={styles.lottie}
        />
        <StyledText style={{ flex: 1 }} variant="b2-m">
          Loving the roasts? Show your appreciation with a small gift.{' '}
          <StyledText style={{ color: colors.primary.yaleBlue }} variant="b2-m">
            YES!
          </StyledText>
        </StyledText>
      </View>
    </View>
  );
};

export default GiftMessage;
