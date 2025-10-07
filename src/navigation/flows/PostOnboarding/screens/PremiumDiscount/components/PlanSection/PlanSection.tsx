import { View } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import {
  PopularChip,
  PriceCard,
} from '../../../Monetization/screens/Pricing/components';
import { Show } from '@components';
import styles from './styles';
import { Props } from './types';

const PlanSection = ({ baseplans, selectedPlan, onClickPlan }: Props) => {
  const renderedPlans = baseplans.map((item) => {
    const isItemSelected =
      selectedPlan?.basePlanIdentifier === item.basePlanIdentifier;
    return (
      <View key={item.basePlanIdentifier}>
        <PriceCard
          flow="premium-discount"
          groupType={'SUBSCRIPTION'}
          isSelected={isItemSelected}
          plan={item}
          setButtonLabel={onClickPlan}
          type={'SUBSCRIPTION'}
        />
        <Show when={item.isPopular}>
          <View style={styles.popularWrapper}>
            <PopularChip />
          </View>
        </Show>
      </View>
    );
  });
  return (
    <View>
      <ScrollView
        bounces
        horizontal
        contentContainerStyle={styles.pricingWrapper}
        showsHorizontalScrollIndicator={false}
      >
        <View style={styles.plansWrapper}>{renderedPlans}</View>
      </ScrollView>
    </View>
  );
};

export default PlanSection;
