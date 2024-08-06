import { Pressable, View } from 'react-native';

import {
  BaseButton,
  Chip,
  Divider,
  OutlinedText,
  StyledText,
} from '@components';
import styles from './styles';
import { Props } from './types';
import FastImage from 'react-native-fast-image';
import { colors, dimensions } from '@foundation';
import { useCallback, useMemo, useState } from 'react';
import { Baseplan } from '@types';
import { PlanSection } from './components';
import { useFetchProducts } from '@hooks';
import {
  getPurchaseButtonLabel,
  sortPlansByPopularity,
} from '../Monetization/screens/Pricing/utils';
import { AnalyticsManager, EventEnum } from '@managers';

const PremiumDiscountScreen = ({ navigation }: Props) => {
  const { data } = useFetchProducts();

  const [selectedBasePlan, setSelectedBasePlan] = useState<Baseplan>();
  const [buttonLabel, setButtonLabel] = useState('');

  const baseplans: Baseplan[] = useMemo(() => {
    if (!data) return [];
    const skus = sortPlansByPopularity(data.data['SUBSCRIPTION']);
    const baseplans: Baseplan[] = [];
    skus.forEach((sku) => {
      sku.baseplans.forEach((baseplan) => {
        baseplans.push(baseplan);
        // The below logic should ideally be in a useEffect but since we know this is only called once, it's fine here
        if (baseplan.isPopular) {
          setSelectedBasePlan(baseplan);
          const { label } = getPurchaseButtonLabel(
            baseplan,
            false,
            'SUBSCRIPTION'
          );
          setButtonLabel(label);
        }
      });
    });
    return baseplans;
  }, [data]);

  const dismissScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const logPurchaseScreenEvents = useCallback(
    (eventName: string, properties?: Record<string, string | number>) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.PremiumOfferScreen,
        eventName,
        properties: properties ?? undefined,
      });
    },
    []
  );

  const getMetricsFromLabel = useCallback((label: string) => {
    const metrics = label.split(' ');
    if (metrics[1] == 'Lifetime') {
      return { validityCount: 10000, validityType: 'Lifetime' };
    } else {
      return { validityCount: parseInt(metrics[1]), validityType: metrics[2] };
    }
  }, []);

  const onClickPlan = useCallback(
    (plan: Baseplan, label: string) => {
      const { validityCount, validityType } = getMetricsFromLabel(label);
      setSelectedBasePlan(plan);
      setButtonLabel(label);
      logPurchaseScreenEvents('Option Selected', {
        validityCount,
        validityType,
        groupType: 'SUBSCRIPTION',
        product_sku_id: plan.skuId,
        base_pkan_identifier: plan.id,
      });
    },
    [getMetricsFromLabel, logPurchaseScreenEvents]
  );

  return (
    <Pressable style={styles.wrapper} onPress={dismissScreen}>
      <View style={styles.innerWrapper}>
        <View style={styles.topWrapper}>
          <OutlinedText style={styles.title}>Schmooze Premium</OutlinedText>
          <View style={styles.imageWrapper}>
            <FastImage
              resizeMode="contain"
              source={require('@images/common/ten-percent-off.webp')}
              style={styles.offImage}
            />
            <View style={styles.chip}>
              <Chip
                colorScheme="blue"
                isSelected={false}
                label="Discount for you"
                size="sm"
              />
            </View>
          </View>
          <StyledText style={styles.text} variant="h4">
            Premium users get{' '}
            <StyledText
              style={[styles.text, { color: colors.primary.blueShadesBlue_4 }]}
              variant="h4"
            >
              2x profiles
            </StyledText>{' '}
            everyday
          </StyledText>
        </View>
        <Divider color={colors.divider.dividerWhiteDiv} />
        <View style={styles.bottomWrapper}>
          <View style={styles.priceWrapper}>
            <StyledText style={styles.priceTitle}>
              Select subscription
            </StyledText>
            <PlanSection
              baseplans={baseplans}
              selectedPlan={selectedBasePlan}
              onClickPlan={onClickPlan}
            />
          </View>
          <PlanChip />
          <View style={{ marginHorizontal: dimensions[5] }}>
            <BaseButton label={buttonLabel.split(' ').slice(0, -2).join(' ')} />
          </View>
        </View>
      </View>
    </Pressable>
  );
};

export default PremiumDiscountScreen;

const PlanChip = () => {
  return (
    <View style={styles.infoWrapper}>
      <View style={styles.bulbWrapper}>
        <FastImage
          source={require('@images/schmoozed-you-matches-screen/bulb-with-sparkles.webp')}
          style={styles.bulb}
        />
      </View>
      <StyledText style={{ flex: 1 }} variant="b2-m">
        Premium users are 10x more likely to get a matches
      </StyledText>
    </View>
  );
};
