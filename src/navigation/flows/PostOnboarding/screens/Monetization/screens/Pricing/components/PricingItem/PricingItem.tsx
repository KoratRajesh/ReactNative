import { Pressable, View } from 'react-native';
import { Show, StyledText } from '@components';
import { colors, dimensions, gradients } from '@foundation';
import { useMemo, useState } from 'react';

import ConsumableCard from '../ConsumableCard';
import FastImage from '@d11/react-native-fast-image';
import FreePremiumCard from '../FreePremiumCard';
import { LinearGradient } from 'expo-linear-gradient';
import PopularChip from '../PopularChip';
import PriceCard from '../PriceCard';
import type { Props } from './types';
import { ScrollView } from 'react-native-gesture-handler';
import styles from './styles';
import { useFetchInitData } from '@hooks';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const selectionText = {
  SUBSCRIPTION: { title: 'Select a subscription', metaText: '' },
  SUPERLIKE: {
    title: 'Select quantity',
    metaText: 'Premium users get 5 supervibes per week',
    highlightedText: '5 supervibes',
  },
  COMPLIMENT: {
    title: 'Select quantity',
    metaText: 'Premium users get up to 2 compliments per week',
    highlightedText: '2 compliments',
  },
  TWO_X_MEMES: {
    title: 'Select days',
    metaText: 'Premium users get 2x profiles everyday',
    highlightedText: '2x profiles',
  },
  READ_RECEIPT: {
    title: 'Select numbers of chatrooms',
    metaText: '',
    highlightedText: '',
  },
};
/**
 * TODO: Current offer display logic is hardcoded for Valentine's campaign.
 * Needs refactoring with proper abstraction
 */

const PricingItem = ({
  skus, // all skus for the current group type
  setHeight,
  onSelectPlan,
  selectedState,
  isPremiumNudgeVisible,
  onPressNudge,
  isOfferActive,
}: Props) => {
  // const normalBaseplans = useMemo(() => {
  //   const baseplans = skus.flatMap((item) => item.baseplans);
  //   return baseplans;
  // }, [skus]);

  const { data: isWomensDayCampaignActive } = useFetchInitData({
    select: (data) => data.isWomensDayCampaignActive,
  });

  const [premiumHeight, setPremiumHeight] = useState(190);

  const type = skus[0].type;
  const groupType = useMemo(() => skus[0].groupType, [skus]);

  // const subscriptionOfferBaseplans = useMemo(() => {
  //   return getSubscriptionOfferBaseplans('SUBSCRIPTION', false);
  // }, [getSubscriptionOfferBaseplans]);

  // const baseplans = useMemo(() => {
  //   const basePlansToRender: Baseplan[] = [];
  //   const shouldUseOffers =
  //     (isWomensDayCampaignActive || isOfferActive) &&
  //     groupType === 'SUBSCRIPTION';

  //   if (!shouldUseOffers) {
  //     basePlansToRender.push(...normalBaseplans);
  //   } else {
  //     basePlansToRender.push(...subscriptionOfferBaseplans);
  //     const normalLifetimePlan = normalBaseplans.find(
  //       (plan) => plan.validityType === 'LIFETIME'
  //     );
  //     if (normalLifetimePlan?.offers.length == 0) {
  //       basePlansToRender.push(normalLifetimePlan);
  //     }
  //   }

  //   return basePlansToRender;
  // }, [isWomensDayCampaignActive, isOfferActive, groupType, subscriptionOfferBaseplans]);

  const gradientColors =
    groupType === 'SUBSCRIPTION'
      ? gradients.tidalGradient
      : gradients.lightBlue;

  const { top } = useSafeAreaInsets();
  const wrapperStyles = {
    paddingTop: Math.max(top, dimensions[24]),
    paddingBottom: 40,
  };

  const offerTextNode = (isItemSelected: boolean) => {
    if (!isWomensDayCampaignActive || type === 'CONSUMABLE' || isOfferActive) {
      return null;
    }

    return (
      <StyledText
        variant="b2"
        style={[
          styles.offerText,
          {
            color: isItemSelected ? colors.common.white : colors.common.black,
          },
        ]}
      >
        Offer ends on 08-Mar-25
      </StyledText>
    );
  };

  const renderedPlans = skus.map((item) => {
    const isItemSelected = selectedState.some(
      (plan) => plan.productDetails.productSkuId === item.productSkuId
    );
    return (
      <View key={item.productSkuId}>
        <PriceCard
          discountPercentage={item.discountPercentage}
          flow="pricing"
          groupType={groupType}
          isSelected={isItemSelected}
          offerTextComponent={offerTextNode(isItemSelected)}
          plan={item}
          type={type}
          isOfferActive={
            groupType === 'SUBSCRIPTION' ? isOfferActive : undefined
          }
          setButtonLabel={(plan, label) => {
            onSelectPlan(
              plan,
              label,
              skus.filter((sku) => sku.productSkuId === plan.productSkuId)[0]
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
    (item) => item?.productDetails?.groupType === groupType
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
                uri: selectedplan[0]?.productDetails?.itemDescUrl ?? '',
                cache: 'immutable',
              }}
            />
          </View>
        </Show>
      </LinearGradient>
      <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
        <View style={styles.innerWrapper}>
          <View style={{ paddingHorizontal: 20 }}>
            <StyledText variant="h4">
              {selectionText[groupType]['title']}
            </StyledText>
          </View>
          <ScrollView
            bounces
            horizontal
            contentContainerStyle={styles.pricingWrapper}
            showsHorizontalScrollIndicator={false}
          >
            <View style={styles.plansWrapper}>{renderedPlans}</View>
          </ScrollView>
          <Show when={isPremiumNudgeVisible}>
            <Pressable style={styles.freeCardWrapper} onPress={onPressNudge}>
              <FreePremiumCard
                // highlightedText={selectionText[groupType]['highlightedText']}
                highlightedText={'5 supervibes'}
                text={selectionText[groupType]['metaText']}
              />
            </Pressable>
          </Show>
        </View>
      </ScrollView>
    </>
  );
};

export default PricingItem;
