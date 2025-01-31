import { Show, StyledText } from '@components';
import { dimensions, gradients } from '@foundation';
import { useMemo, useState } from 'react';

import ConsumableCard from '../ConsumableCard';
import FastImage from 'react-native-fast-image';
import FreePremiumCard from '../FreePremiumCard';
import { LinearGradient } from 'expo-linear-gradient';
import PopularChip from '../PopularChip';
import PriceCard from '../PriceCard';
import type { Props } from './types';
import { ScrollView } from 'react-native-gesture-handler';
import { Pressable, View } from 'react-native';
import styles from './styles';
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
const PricingItem = ({
  sku,
  setHeight,
  setButtonLabel,
  selectedState,
  isPremiumNudgeVisible,
  onPressNudge,
  selectedIndex,
}: Props) => {
  console.log({ skus: sku[selectedIndex], selectedIndex });
  const baseplans = useMemo(() => {
    const baseplans = sku.flatMap((item) => item.baseplans);
    return baseplans;
  }, [sku]);

  const [premiumHeight, setPremiumHeight] = useState(190);

  const type = sku[0].type;
  const groupType = sku[0].groupType;
  const gradientColors =
    groupType === 'SUBSCRIPTION'
      ? gradients.tidalGradient
      : gradients.lightBlue;

  const { top } = useSafeAreaInsets();
  const wrapperStyles = {
    paddingTop: Math.max(top, dimensions[24]),
    paddingBottom: 40,
  };

  const renderedPlans = baseplans.map((item) => {
    const isItemSelected = selectedState.some((plan) => plan.id === item.id);

    return (
      <View key={item.id}>
        <PriceCard
          flow="pricing"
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
                uri: selectedplan[0]?.sku?.baseplans[0]?.itemDescUrl ?? '',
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
