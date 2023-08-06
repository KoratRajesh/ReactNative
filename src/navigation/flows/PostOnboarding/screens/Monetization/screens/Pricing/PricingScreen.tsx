import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';

import {
  BaseButton,
  CrossIcon,
  OutlinedText,
  ScreenFrame,
  StyledText,
  TopNavIconButton,
} from '@components';
import { PremiumCard, PriceTile } from './components';

import { colors, dimensions } from '@foundation';
import styles from './styles';

const PricingScreen = () => {
  const { top } = useSafeAreaInsets();

  const wrapperStyles = {
    paddingTop: Math.max(top, dimensions[12]),
  };

  return (
    <ScreenFrame colors={[colors.white, colors.white]}>
      <View style={styles.wrapper}>
        <LinearGradient
          colors={['rgba(225, 245, 162, 1)', 'rgba(141, 207, 163, 1)']}
          style={styles.header}
        >
          <View style={[styles.titleView, wrapperStyles]}>
            <TopNavIconButton
              icon={<CrossIcon color={colors.steelBlue} size={dimensions[4]} />}
            />
            <OutlinedText shadowVariant="sm" variant="h2-pro">
              Schmooze Premium
            </OutlinedText>
          </View>
          <PremiumCard />
        </LinearGradient>
        <View style={styles.pricingWrapper}>
          <StyledText variant="h4">Select a subscription</StyledText>
          <PriceTile />
          <PriceTile />
          <PriceTile />
          <StyledText
            style={{ color: colors.onyxBlue, textAlign: 'center' }}
            variant="b2-m"
          >
            This is a recurring subscription that you can cancel anytime
          </StyledText>
        </View>
        <View style={styles.buttonWrapper}>
          <BaseButton label="Get 1 Month Subscription for ₹299" />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default PricingScreen;
