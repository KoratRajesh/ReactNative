import { View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { StyledText } from '@components';
import { colors, dimensions } from '@foundation';

import PriceTile from '../PriceTile';
import PremiumCard from '../PremiumCard';
import styles from './styles';

const PricingItem = () => {
  const { top } = useSafeAreaInsets();

  const wrapperStyles = {
    paddingTop: Math.max(top, dimensions[24]),
  };

  return (
    <>
      <LinearGradient
        colors={['rgba(225, 245, 162, 1)', 'rgba(141, 207, 163, 1)']}
        style={[styles.header, wrapperStyles]}
      >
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
    </>
  );
};

export default PricingItem;
