import { ArrowDivider, Show, StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { colors, dimensions } from '@foundation';
import {
  useFetchAvailableItems,
  useFetchInitData,
  useShortcutConfigInfo,
} from '@hooks';
import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useEffect, useMemo } from 'react';
import { View } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import PriceCard from '../PriceCard';
import RocketPackageUpsell from '../RocketPackageUpsell';
import SaveChip from '../SaveChip';
import YouGotMatchInfoCard from '../YouGotMatchInfoCard';
import styles from './styles';
import type { Props } from './types';
import PremiumProUpsell from '../PremiumProUpsell';

/**
 * TODO: Current offer display logic is hardcoded for Valentine's campaign.
 * Needs refactoring with proper abstraction
 */

const headerGradient = ['#EDF6FF', '#B5DDF7'] as const;
const headerGradientSub = ['#E1F5A2', '#8DCFA3'] as const;

const PricingItem = ({
  skus, // all skus for the current group type
  setHeight,
  onSelectPlan,
  selectedState,
  templateDetails,
  onPressNudgeCard,
  onNudgeAppeared,
  isScreenSelected,
  nudgeData,
}: Props) => {
  const { data: isWomensDayCampaignActive } = useFetchInitData({
    select: (data) => data.isWomensDayCampaignActive,
  });
  const type = skus[0].type;
  const groupType = useMemo(() => skus[0].groupType, [skus]);

  const gradientColors =
    groupType === 'SUBSCRIPTION' ? headerGradientSub : headerGradient;
  const { top } = useSafeAreaInsets();
  const wrapperStyles = {
    paddingTop: Math.max(top, dimensions[24]),
    paddingBottom: 40,
  };

  const selectedplan = selectedState.filter(
    (item) => item?.productDetails?.groupType === groupType
  );

  const isOfferActive = useMemo(() => {
    return selectedplan.length > 0
      ? selectedplan[0]?.productDetails.isOffer
      : false;
  }, [selectedplan]);

  const offerTextNode = useCallback(
    (isItemSelected: boolean) => {
      if (
        !isWomensDayCampaignActive ||
        type === 'CONSUMABLE' ||
        isOfferActive
      ) {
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
    },
    [isOfferActive, isWomensDayCampaignActive, type]
  );

  const hasAnyDiscountContent = useMemo(() => {
    const hasAnyMatchChances =
      skus?.some((item) => !!item?.lastPurchasedText) ?? false;
    const willShowOfferText = !!offerTextNode(true);
    return hasAnyMatchChances || willShowOfferText;
  }, [skus, offerTextNode]);

  const { eligiblePlans } = useShortcutConfigInfo();
  const showRocketUpsellCard = useMemo(() => {
    return (
      (groupType === 'SHORTCUT_PROFILE' || groupType === 'BOOST_PROFILE') &&
      eligiblePlans.length > 0
    );
  }, [eligiblePlans.length, groupType]);

  const { data: availableItems } = useFetchAvailableItems();

  const isProOrMax = useMemo(() => {
    const premiumGroupType = availableItems?.premiumDetails?.groupType;
    return (
      premiumGroupType === 'SUBSCRIPTION_PLUS' ||
      premiumGroupType === 'SUBSCRIPTION_VIP'
    );
  }, [availableItems?.premiumDetails?.groupType]);

  const showAdvancedFilterUpsellCard = useMemo(() => {
    return groupType === 'SY_ADVANCED_FILTER' && !isProOrMax;
  }, [groupType, isProOrMax]);

  const showUnlimitedLikesUpsellCard = useMemo(() => {
    return groupType === 'SY_UNLIMITED_LIKES' && !isProOrMax;
  }, [groupType, isProOrMax]);

  const showPokeCard = useMemo(() => {
    return groupType === 'POKE' && nudgeData.Poke.topThree.length > 0;
  }, [groupType, nudgeData.Poke.topThree.length]);

  const showSuperlikeCard = useMemo(() => {
    return groupType === 'SUPERLIKE' && nudgeData.Superlike.topThree.length > 0;
  }, [groupType, nudgeData.Superlike.topThree.length]);

  const showComplimentCard = useMemo(() => {
    return (
      groupType === 'COMPLIMENT' && nudgeData.Compliment.topThree.length > 0
    );
  }, [groupType, nudgeData.Compliment.topThree.length]);

  const totalMatch =
    groupType === 'COMPLIMENT'
      ? nudgeData.Compliment.count
      : groupType === 'SUPERLIKE'
      ? nudgeData.Superlike.count
      : nudgeData.Poke.count;

  const matchInfoTitle = `You’ve got ${
    totalMatch > 1 ? `${totalMatch} matches` : 'a match'
  } from ${
    groupType === 'COMPLIMENT'
      ? 'Compliment'
      : groupType === 'SUPERLIKE'
      ? 'Supervibe'
      : 'Poke'
  }`;
  const profileImages =
    groupType === 'COMPLIMENT'
      ? nudgeData.Compliment.topThree
      : groupType === 'SUPERLIKE'
      ? nudgeData.Superlike.topThree
      : nudgeData.Poke.topThree;

  const bottomUpsellCard = showRocketUpsellCard ? (
    <RocketPackageUpsell onPress={() => onPressNudgeCard('CMB__SCP_BSP')} />
  ) : showSuperlikeCard ? (
    <YouGotMatchInfoCard
      matchInfoTitle={matchInfoTitle}
      profileImages={profileImages}
      onPress={() => onPressNudgeCard('SUPERLIKE')}
    />
  ) : showPokeCard ? (
    <YouGotMatchInfoCard
      matchInfoTitle={matchInfoTitle}
      profileImages={profileImages}
      onPress={() => onPressNudgeCard('POKE')}
    />
  ) : showComplimentCard ? (
    <YouGotMatchInfoCard
      matchInfoTitle={matchInfoTitle}
      profileImages={profileImages}
      onPress={() => onPressNudgeCard('COMPLIMENT')}
    />
  ) : showAdvancedFilterUpsellCard ? (
    <PremiumProUpsell
      type="SY_ADVANCED_FILTER"
      onPress={() =>
        onPressNudgeCard('SUBSCRIPTION_PLUS', 'SY_ADVANCED_FILTER')
      }
    />
  ) : showUnlimitedLikesUpsellCard ? (
    <PremiumProUpsell
      type="SY_UNLIMITED_LIKES"
      onPress={() =>
        onPressNudgeCard('SUBSCRIPTION_PLUS', 'SY_UNLIMITED_LIKES')
      }
    />
  ) : undefined;

  useEffect(() => {
    if (isScreenSelected && showRocketUpsellCard) {
      onNudgeAppeared('CMB__SCP_BSP');
    }
  }, [isScreenSelected, onNudgeAppeared, showRocketUpsellCard]);

  const renderedPlans = skus.map((item) => {
    const isItemSelected = selectedState.some(
      (plan) => plan.id === item.basePlanIdentifier
    );
    return (
      <View key={item.basePlanIdentifier}>
        <PriceCard
          discountPercentage={item.discountPercentage}
          flow="pricing"
          forceShowDiscountWrapper={hasAnyDiscountContent}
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
              skus.filter(
                (item) => item?.basePlanIdentifier === plan?.basePlanIdentifier
              )[0]
            );
          }}
        />
        <Show when={item.discountPercentage > 0}>
          <View style={styles.saveWrapper}>
            <SaveChip percentage={item.discountPercentage} />
          </View>
        </Show>
        {/* <Show when={item.isPopular}>
          <View style={styles.popularWrapper}>
            <PopularChip />
          </View>
        </Show> */}
      </View>
    );
  });

  const selectedplanHeaderImage =
    selectedplan.length > 0
      ? selectedplan[0]?.productDetails.itemDescUrl ?? ''
      : '';

  return (
    <>
      <LinearGradient
        colors={gradientColors}
        style={[styles.header, wrapperStyles]}
        onLayout={(event) => {
          setHeight(event.nativeEvent.layout.height);
        }}
      >
        <View
          style={[
            styles.premiumImage,
            {
              backgroundColor: colors.common.transparent,
            },
          ]}
        >
          <FastImage
            resizeMode="contain"
            style={{ flex: 1, borderRadius: 16 }}
            source={{
              uri: selectedplanHeaderImage,
              cache: 'immutable',
            }}
          />
        </View>
      </LinearGradient>
      <View>
        <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
          <View style={styles.innerWrapper}>
            {skus.length > 1 ? (
              <View style={styles.selectorTextWrap}>
                <StyledText variant="h4">
                  {templateDetails?.otherMeta?.itemSelectorText ?? ''}
                </StyledText>
              </View>
            ) : (
              <View style={styles.planTextWrap}>
                <ArrowDivider width={100} />
                <StyledText style={styles.selectorText} variant="b2-m">
                  Plan
                </StyledText>
                <ArrowDivider width={100} />
              </View>
            )}
            <ScrollView
              bounces
              horizontal
              scrollEnabled={skus.length > 3}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={[
                styles.pricingWrapper,
                skus.length === 1 && styles.pricingWrapperSingle,
              ]}
            >
              <View
                style={[
                  styles.plansWrapper,
                  skus.length === 1 && styles.plansWrapperSingle,
                ]}
              >
                {renderedPlans}
              </View>
            </ScrollView>
          </View>
        </ScrollView>
        {bottomUpsellCard}
      </View>
    </>
  );
};

export default PricingItem;
