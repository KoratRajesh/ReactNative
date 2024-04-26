import { View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, dimensions } from '@foundation';

import { OnClickPlan, Props } from './types';
import styles from './styles';
import {
  CrossIcon,
  ScreenFrame,
  StyledText,
  TopNavIconButton,
} from '@components';
import { useFetchProducts } from '@hooks';
import { useCallback, useMemo, useState } from 'react';
import {
  getPurchaseButtonLabel,
  sortPlansByPopularity,
} from '../Pricing/utils';
import { Baseplan } from '@types';
import { OfferCard } from './components';

const OfferScreen = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const { data } = useFetchProducts({});

  const wrapperStyles: ViewStyle = {
    paddingTop: Math.max(top, dimensions[12]),
  };

  const navigateToPrevScreen = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  }, [navigation]);

  const [selectedPlan, setSelectedPlan] = useState<Baseplan>();
  const [buttonLabel, setButtonLabel] = useState('');

  const baseplans: Baseplan[] = useMemo(() => {
    if (!data) return [];
    const skus = sortPlansByPopularity(data.data[route.params.groupType]);
    const baseplans: Baseplan[] = [];
    skus.forEach((sku) => {
      sku.baseplans.forEach((baseplan) => {
        baseplans.push(baseplan);
        // The below logic should ideally be in a useEffect but since we know this is only called once, it's fine here
        if (baseplan.isPopular) {
          setSelectedPlan(baseplan);
          const { label } = getPurchaseButtonLabel(
            baseplan,
            true,
            route.params.groupType
          );
          setButtonLabel(label);
        }
      });
    });
    return baseplans;
  }, [data, route.params.groupType]);

  const onClickPlan: OnClickPlan = useCallback((plan, label) => {
    setSelectedPlan(plan);
    setButtonLabel(label.split(' ').slice(0, -2).join(' '));
  }, []);

  const onClickPurchase = useCallback(() => {}, []);

  return (
    <ScreenFrame colors={['#E1F5A2', '#8DCFA3']}>
      <View style={[styles.wrapper, wrapperStyles]}>
        <View style={styles.header}>
          <TopNavIconButton
            icon={<CrossIcon color={colors.steelBlue} size={dimensions[4]} />}
            onPress={navigateToPrevScreen}
          />
        </View>
        <View style={styles.innerWrapper}>
          <OfferCard
            baseplans={baseplans}
            buttonLabel={buttonLabel}
            groupType={route.params.groupType}
            selectedPlan={selectedPlan}
            onClickPlan={onClickPlan}
            onClickPurchase={onClickPurchase}
          />
        </View>
        <View style={styles.metaText}>
          <StyledText variant="b2-m">*Top 10% of 500K+ users</StyledText>
        </View>
      </View>
    </ScreenFrame>
  );
};

export default OfferScreen;
