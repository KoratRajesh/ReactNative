import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { StyledText } from '@components';
import { colors, dimensions } from '@foundation';

import PriceTile from '../PriceTile';
import PremiumCard from '../PremiumCard';
import styles from './styles';

import type { Props } from './types';
import { ScrollView } from 'react-native-gesture-handler';

const PricingItem = ({ sku }: Props) => {
  const baseplans = sku.flatMap((item) => item.baseplans);
  const { top } = useSafeAreaInsets();

  const wrapperStyles = {
    paddingTop: Math.max(top, dimensions[24]),
  };
  const renderedPlans = baseplans.map((item) => (
    <PriceTile key={item.id} plan={item} type={sku[0].type} />
  ));

  return (
    <>
      <LinearGradient
        colors={['rgba(225, 245, 162, 1)', 'rgba(141, 207, 163, 1)']}
        style={[styles.header, wrapperStyles]}
      >
        <PremiumCard />
      </LinearGradient>
      <ScrollView bounces={false} contentContainerStyle={styles.pricingWrapper}>
        <StyledText variant="h4">Select a subscription</StyledText>
        {renderedPlans}
        <StyledText
          style={{ color: colors.onyxBlue, textAlign: 'center' }}
          variant="b2-m"
        >
          This is a recurring subscription that you can cancel anytime
        </StyledText>
      </ScrollView>
    </>
  );
};

export default PricingItem;
