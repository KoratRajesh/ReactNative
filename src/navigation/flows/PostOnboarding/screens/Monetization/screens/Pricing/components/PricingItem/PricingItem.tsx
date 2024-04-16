import { useMemo } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScrollView } from 'react-native-gesture-handler';

import { Divider, Show, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import PremiumCard from '../PremiumCard';
import styles from './styles';

import type { Props } from './types';
import ConsumableCard from '../ConsumableCard';
import { View } from 'react-native';
import PriceCard from '../PriceCard';
import { useFetchProducts, useFetchReferralCard } from '@hooks';
import FreePremiumCard from '../FreePremiumCard';
import PopularChip from '../PopularChip';

const selectionText = {
  SUBSCRIPTION: 'Select a subscription',
  SUPERLIKE: 'Select quantity',
  COMPLIMENT: 'Select quantity',
  TWO_X_MEMES: 'Select days',
  READ_RECEIPT: 'Select numbers of chatrooms',
};
const PricingItem = ({
  sku,
  setHeight,
  setButtonLabel,
  selectedState,
  presentInviteSheet,
}: Props) => {
  const baseplans = sku.flatMap((item) => item.baseplans);
  const { data: products } = useFetchProducts();
  const { data: referralData } = useFetchReferralCard();

  const type = sku[0].type;
  const groupType = sku[0].groupType;
  const gradientColors =
    groupType === 'SUBSCRIPTION'
      ? ['#E1F5A2', '#8DCFA3']
      : ['#CDE7F9', '#9FD2F4'];

  const cardMetas = useMemo(() => {
    if (!products) return [];
    const freePremium = products.freePremiumData;
    if (!freePremium[groupType]) return [];

    return freePremium[groupType].map((item) => item.cardMeta);
  }, [groupType, products]);

  const { top } = useSafeAreaInsets();
  const wrapperStyles = {
    paddingTop: Math.max(top, dimensions[24]),
    paddingBottom: 40,
  };

  const maxReferralReached = useMemo(() => {
    return (
      (referralData?.progressBarDetails.invitedCount ?? 0) >=
      (referralData?.progressBarDetails.maxCount ?? 0)
    );
  }, [
    referralData?.progressBarDetails.invitedCount,
    referralData?.progressBarDetails.maxCount,
  ]);

  const renderedPlans = baseplans.map((item) => {
    const isItemSelected = selectedState.some((plan) => plan.id === item.id);

    return (
      <View key={item.id}>
        <PriceCard
          groupType={groupType}
          isSelected={isItemSelected}
          plan={item}
          type={type}
          setButtonLabel={(plan, label) => {
            setButtonLabel(
              plan,
              label,
              sku.filter((item) => item.skuId === plan.skuId)[0]
            );
          }}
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
    <>
      <LinearGradient
        colors={gradientColors}
        style={[styles.header, wrapperStyles]}
        onLayout={(event) => {
          setHeight(event.nativeEvent.layout.height);
        }}
      >
        <Show
          fallback={<ConsumableCard groupType={groupType} />}
          when={groupType === 'SUBSCRIPTION'}
        >
          <PremiumCard planId={selectedState[0].id} />
        </Show>
      </LinearGradient>
      <ScrollView>
        <View style={styles.innerWrapper}>
          <View style={{ paddingHorizontal: 20 }}>
            <StyledText variant="h4">{selectionText[groupType]}</StyledText>
          </View>
          <ScrollView
            bounces
            horizontal
            contentContainerStyle={styles.pricingWrapper}
            showsHorizontalScrollIndicator={false}
          >
            <View style={styles.plansWrapper}>{renderedPlans}</View>
          </ScrollView>
          <Show when={cardMetas.length > 0 && !maxReferralReached}>
            <View style={styles.freeCardWrapper}>
              <Divider color={colors.dividerBlue} />
              {cardMetas.map((meta) => (
                <FreePremiumCard
                  key={meta?.text}
                  text={meta?.text ?? ''}
                  uri={meta?.iconUrl ?? ''}
                  onPress={presentInviteSheet}
                />
              ))}
            </View>
          </Show>
        </View>
      </ScrollView>
    </>
  );
};

export default PricingItem;
