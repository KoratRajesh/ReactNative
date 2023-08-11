import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Show, StyledText } from '@components';
import { colors, dimensions } from '@foundation';

import PriceTile from '../PriceTile';
import PremiumCard from '../PremiumCard';
import styles from './styles';

import type { Props } from './types';
import { ScrollView } from 'react-native-gesture-handler';
import ConsumableCard from '../ConsumableCard';

const PricingItem = ({
  sku,
  setHeight,
  setButtonLabel,
  selectedState,
}: Props) => {
  const baseplans = sku.flatMap((item) => item.baseplans);
  const type = sku[0].type;
  const groupType = sku[0].groupType;
  const gradientColors =
    groupType === 'SUBSCRIPTION'
      ? ['#8DCFA3', '#E1F5A2']
      : ['#CDE7F9', '#9FD2F4'];

  const { top } = useSafeAreaInsets();
  const wrapperStyles = {
    paddingTop: Math.max(top, dimensions[24]),
    paddingBottom: 40,
  };

  const renderedPlans = baseplans.map((item) => {
    const isItemSelected = selectedState.some((plan) => plan.id === item.id);

    return (
      <PriceTile
        key={item.id}
        isSelected={isItemSelected}
        plan={item}
        type={type}
        setButtonLabel={(plan, label) =>
          setButtonLabel(
            plan,
            label,
            sku.filter((item) => item.skuId === plan.skuId)[0]
          )
        }
      />
    );
  });
  return (
    <>
      <LinearGradient
        colors={gradientColors}
        style={[styles.header, wrapperStyles]}
        onLayout={(event) => setHeight(event.nativeEvent.layout.height)}
      >
        <Show
          fallback={<ConsumableCard groupType={groupType} />}
          when={groupType === 'SUBSCRIPTION'}
        >
          <PremiumCard />
        </Show>
      </LinearGradient>
      <ScrollView contentContainerStyle={styles.pricingWrapper}>
        <StyledText variant="h4">Select a subscription</StyledText>
        {renderedPlans}
        <Show when={type !== 'CONSUMABLE'}>
          <StyledText
            style={{ color: colors.onyxBlue, textAlign: 'center' }}
            variant="b2-m"
          >
            This is a recurring subscription that you can cancel anytime
          </StyledText>
        </Show>
      </ScrollView>
    </>
  );
};

export default PricingItem;
