import { useMemo } from 'react';
import { Platform, Pressable, View } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { ScrollView } from 'react-native-gesture-handler';
import { LinearGradient } from 'expo-linear-gradient';
import FastImage from '@d11/react-native-fast-image';
import { FeatureRow, IncludedTitleWithSeparator } from '../index';
import { PurchasableGroupTypes } from '@types';
import { PREMIUM_INCLUDES_ICON_MAP, dimensions } from '@foundation';
import { StyledText } from '@components';
import styles from '../../styles';
import { Props } from './types';

const TIER_ORDER = {
  SUBSCRIPTION: 0,
  SUBSCRIPTION_PLUS: 1,
  SUBSCRIPTION_VIP: 2,
} as const;

const TIER_UPGRADE_TEXT = {
  SUBSCRIPTION: undefined,
  SUBSCRIPTION_PLUS: 'Everything from Premium LITE',
  SUBSCRIPTION_VIP: 'Everything from Premium PRO',
} as const;

const CarouselTierItem = ({
  item,
  tierIndex,
  animationValue,
  plans,
  renderHeaderTile,
  renderedTierwiseProducts,
  getShowTick,
  headerList,
  visibleOfferings,
  onPressInfoIcon,
  onPressUnlockMoreFeatures,
  selectedPlan,
}: Props) => {
  const animatedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      animationValue.value,
      [-0.6, 0, 0.6],
      [0, 1, 0],
      'clamp'
    ),
    transform: [
      {
        scale: interpolate(
          animationValue.value,
          [-1, 0, 1],
          [0.94, 1, 0.94],
          'clamp'
        ),
      },
    ],
  }));

  const tierType = item.groupType;
  const tierRank = TIER_ORDER[tierType as keyof typeof TIER_ORDER];

  const tierIndexMap = useMemo(() => {
    return headerList.reduce<Record<string, number>>((acc, h, idx) => {
      acc[h.groupType] = idx;
      return acc;
    }, {});
  }, [headerList]);

  const featuresToDisplay = useMemo(() => {
    return visibleOfferings
      .filter(({ itemName }) => {
        if (itemName === 'HEADER_TITLE_ROW') return false;
        if (!getShowTick(itemName, tierIndex)) return false;
        return Object.entries(TIER_ORDER).every(([type, rank]) => {
          if (rank >= tierRank) return true;
          const idx = tierIndexMap[type];
          return idx === undefined || !getShowTick(itemName, idx);
        });
      })
      .map((item) => {
        const matchingItem = selectedPlan?.items?.find(
          (planItem) => planItem.name === item.itemName
        );
        return {
          ...item,
          itemInfo: matchingItem?.itemInfo ?? item.itemInfo,
        };
      });
  }, [
    visibleOfferings,
    tierIndex,
    tierRank,
    tierIndexMap,
    getShowTick,
    selectedPlan,
  ]);

  const includedTitle = headerList[tierIndex]?.titleText ?? '';
  const upgradeText: string | undefined =
    TIER_UPGRADE_TEXT[tierType as keyof typeof TIER_UPGRADE_TEXT];
  const nextTierIndex = useMemo(() => {
    const nextRank = tierRank + 1;
    const nextType = Object.entries(TIER_ORDER).find(
      ([, rank]) => rank === nextRank
    )?.[0];
    return nextType ? tierIndexMap[nextType] : undefined;
  }, [tierRank, tierIndexMap]);

  const unlockMoreList = useMemo(() => {
    if (nextTierIndex === undefined) return [];

    return visibleOfferings
      .filter(({ itemName }) => {
        if (itemName === 'HEADER_TITLE_ROW') return false;
        const inNext = getShowTick(itemName, nextTierIndex);
        const inCurrent = getShowTick(itemName, tierIndex);
        return inNext && !inCurrent;
      })
      .map((item) => item.itemName as PurchasableGroupTypes);
  }, [nextTierIndex, visibleOfferings, getShowTick, tierIndex]);

  const pressPremiumIncludes =
    tierType === 'SUBSCRIPTION_PLUS'
      ? 'FROM_PREMIUM_INCLUDES'
      : tierType === 'SUBSCRIPTION_VIP'
      ? 'FROM_PREMIUM_PLUS_INCLUDES'
      : '';

  const onPressUnlockMore = () => {
    onPressUnlockMoreFeatures(
      tierType === 'SUBSCRIPTION' ? 1 : 2,
      tierType === 'SUBSCRIPTION' ? 'SUBSCRIPTION_PLUS' : 'SUBSCRIPTION_VIP'
    );
  };

  const unlockText =
    tierType === 'SUBSCRIPTION_PLUS'
      ? `🔓 Unlock ${unlockMoreList.length} more features with ultimate dating package`
      : `🔓 Unlock ${unlockMoreList.length} more features for best value`;

  const horizontalMargins = useMemo(() => {
    if (Platform.OS === 'ios')
      return {
        marginLeft: -8,
        marginRight: dimensions[5],
      };
    return {
      marginLeft: -dimensions[5],
      marginRight: dimensions[5],
    };
  }, []);

  return (
    <View style={{ flex: 1, gap: 32 }}>
      <View style={{ height: 64 }}>{renderHeaderTile({ item })}</View>
      <Animated.View style={[{ flex: 1 }, animatedStyle]}>
        <ScrollView
          contentContainerStyle={[styles.scrollView, horizontalMargins]}
        >
          <View style={styles.plansWrap}>
            {renderedTierwiseProducts(plans, tierIndex)}
          </View>

          <View style={styles.includedListWrap}>
            <IncludedTitleWithSeparator includedTitle={includedTitle} />
            <View style={{ gap: 16, marginTop: 24 }}>
              {upgradeText ? (
                <FeatureRow
                  showGradientText
                  text={upgradeText}
                  icon={
                    PREMIUM_INCLUDES_ICON_MAP[tierType as PurchasableGroupTypes]
                  }
                  onPressInfo={() => onPressInfoIcon(pressPremiumIncludes)}
                />
              ) : null}
              {featuresToDisplay.map(({ itemName, itemInfo }) => (
                <FeatureRow
                  key={itemName}
                  text={itemInfo}
                  icon={
                    PREMIUM_INCLUDES_ICON_MAP[itemName as PurchasableGroupTypes]
                  }
                  onPressInfo={() => onPressInfoIcon(itemName)}
                />
              ))}
            </View>
            {unlockMoreList.length > 0 ? (
              <Pressable
                style={styles.unlockMoreWrap}
                onPress={onPressUnlockMore}
              >
                <LinearGradient
                  colors={['#042730', '#0D596F']}
                  style={styles.bgGradient}
                />
                <View style={styles.unlockMoreContent}>
                  <StyledText style={styles.unlockMoreText}>
                    {unlockText}
                  </StyledText>
                  <View style={styles.unlockMoreIconWrap}>
                    {unlockMoreList.map((item) => (
                      <FastImage
                        key={item}
                        resizeMode="contain"
                        style={styles.featureRowIcon}
                        source={
                          PREMIUM_INCLUDES_ICON_MAP[
                            item as PurchasableGroupTypes
                          ]
                        }
                      />
                    ))}
                  </View>
                  <View style={styles.unlockMoreBottom}>
                    <LinearGradient
                      end={{ x: 1, y: 0 }}
                      start={{ x: 0, y: 0 }}
                      style={styles.bgGradient}
                      colors={
                        tierType === 'SUBSCRIPTION_PLUS'
                          ? ['#AC86E9', '#D6DEFF']
                          : ['#728ADB', '#D6DEFF']
                      }
                    />
                    <FastImage
                      resizeMode="contain"
                      style={styles.unlockMoreIcon}
                      source={
                        tierType === 'SUBSCRIPTION_PLUS'
                          ? require('@images/premium-icons/max-text.webp')
                          : require('@images/premium-icons/pro-text.webp')
                      }
                    />
                  </View>
                </View>
              </Pressable>
            ) : null}
          </View>
        </ScrollView>
      </Animated.View>
    </View>
  );
};

export default CarouselTierItem;
