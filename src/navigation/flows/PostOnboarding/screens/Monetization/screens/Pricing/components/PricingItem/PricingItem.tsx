import { Show, StyledText, TextDivider } from '@components';
import { dimensions, gradients } from '@foundation';
import { useFetchProducts, useFetchReferralCard } from '@hooks';
import { useMemo, useRef, useState } from 'react';

import ConsumableCard from '../ConsumableCard';
import FastImage from 'react-native-fast-image';
import FreePremiumCard from '../FreePremiumCard';
import { LinearGradient } from 'expo-linear-gradient';
import PopularChip from '../PopularChip';
import PriceCard from '../PriceCard';
import type { Props } from './types';
import { ScrollView } from 'react-native-gesture-handler';
import { View } from 'react-native';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { sortPlansByPopularity } from '../../utils';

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
  const { data: products } = useFetchProducts();
  const baseplans = useMemo(() => {
    const baseplans = sku.flatMap((item) => item.baseplans);
    return sortPlansByPopularity(baseplans);
  }, [sku]);
  const { data: referralData } = useFetchReferralCard();
  const [premiumHeight, setPremiumHeight] = useState(190);
  const carouselRef = useRef<ScrollView>(null);

  const type = sku[0].type;
  const groupType = sku[0].groupType;
  const gradientColors =
    groupType === 'SUBSCRIPTION'
      ? gradients.tidalGradient
      : gradients.lightBlue;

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
  const selectedplan = selectedState.filter(
    (item) => item.sku.groupType === groupType
  );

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
          when={groupType === 'SUBSCRIPTION'}
          fallback={
            <View
              onLayout={(e) => setPremiumHeight(e.nativeEvent.layout.height)}
            >
              <ConsumableCard groupType={groupType} />
            </View>
          }
        >
          <View style={[styles.premiumImage, { height: premiumHeight + 6 }]}>
            <FastImage
              resizeMode="contain"
              style={{ flex: 1, borderRadius: 12 }}
              source={{
                uri: selectedplan[0].sku.baseplans[0].itemDescUrl ?? '',
                cache: 'immutable',
              }}
            />
          </View>
        </Show>
      </LinearGradient>
      <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
        <View style={styles.innerWrapper}>
          <View style={{ paddingHorizontal: 20 }}>
            <StyledText variant="h4">{selectionText[groupType]}</StyledText>
          </View>
          <ScrollView
            ref={carouselRef}
            bounces
            horizontal
            contentContainerStyle={styles.pricingWrapper}
            showsHorizontalScrollIndicator={false}
          >
            <View style={styles.plansWrapper}>{renderedPlans}</View>
          </ScrollView>
          <Show when={cardMetas.length > 0 && !maxReferralReached}>
            <View style={styles.freeCardWrapper}>
              <TextDivider text="or" variant="white" />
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
