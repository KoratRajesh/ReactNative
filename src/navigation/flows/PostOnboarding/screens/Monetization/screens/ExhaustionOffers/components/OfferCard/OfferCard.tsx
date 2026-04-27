import { HighlightedText, PrimaryButton, Show, StyledText } from '@components';
import { PopularChip, PriceCard } from '../../../Pricing/components';

import FastImage from '@d11/react-native-fast-image';
import { colors } from '@foundation';
import { LinearGradient } from 'expo-linear-gradient';
import { useMemo } from 'react';
import { View } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import { Props } from './types';
import styles from './styles';

const OFFER_END_DATE = '2025-03-08';
const OFFER_END_DISPLAY_DATE = '08/03/25';

const OfferCard = ({
  baseplans,
  buttonLabel,
  groupType,
  onClickPlan,
  onClickPurchase,
  selectedPlan,
  gifUri,
  title,
  subtitle,
  selectedDiscount,
  footerText,
  footerHighlightedWords,
}: Props) => {
  const type = groupType === 'SUBSCRIPTION' ? 'SUBSCRIPTION' : 'CONSUMABLE';
  const isTodayBefore14Feb = useMemo(() => {
    const today = new Date();
    const targetDate = new Date(OFFER_END_DATE);
    return today <= targetDate;
  }, []);
  const hasAnyDiscountContent = useMemo(() => {
    return baseplans?.some(
      (item) => !!item?.lastPurchasedText || (item?.discountPercentage ?? 0) > 0
    );
  }, [baseplans]);

  const renderedPlans = baseplans.map((item) => {
    const isItemSelected =
      selectedPlan?.basePlanIdentifier === item.basePlanIdentifier;

    return (
      <View key={item.basePlanIdentifier}>
        <PriceCard
          flow="offer"
          forceShowDiscountWrapper={hasAnyDiscountContent}
          groupType={groupType}
          isSelected={isItemSelected}
          plan={item}
          setButtonLabel={onClickPlan}
          type={type}
        />
        <Show when={item.isPopular}>
          <View style={styles.popularWrapper}>
            <PopularChip />
          </View>
        </Show>
      </View>
    );
  });

  // const headerTitle = useMemo(() => {
  //   if (groupType === 'SUBSCRIPTION' && isTodayBefore14Feb) {
  //     return `WOMEN'S DAY SPECIAL`;
  //   }
  //   return `ONLY FOR YOU ❤️`;
  // }, [groupType, isTodayBefore14Feb]);

  return (
    <ScrollView contentContainerStyle={{ paddingTop: 12 }}>
      <View style={styles.wrapper}>
        <StyledText style={styles.text} variant="b-ultra">
          {title}
        </StyledText>
        <Show when={isTodayBefore14Feb ? groupType === 'SUBSCRIPTION' : false}>
          <LinearGradient
            end={{ x: 1, y: 0 }}
            start={{ x: 0, y: 0 }}
            style={{ marginTop: 12, marginBottom: 20 }}
            colors={[
              'rgba(235, 243, 249, 0.05)',
              'rgba(71, 161, 220, 0.15)',
              'rgba(71, 161, 220, 0.15)',
              'rgba(235, 243, 249, 0.14)',
            ]}
          >
            <StyledText style={styles.popularText} variant="b2-m">
              ⏳ Offer ends {OFFER_END_DISPLAY_DATE}
            </StyledText>
          </LinearGradient>
        </Show>
        <View style={{ gap: 24 }}>
          <PaddedWrapper>
            <FastImage source={{ uri: gifUri }} style={styles.gif} />
          </PaddedWrapper>
          <View>
            <PaddedWrapper>
              <StyledText style={styles.text}>{subtitle}</StyledText>
            </PaddedWrapper>
            <ScrollView
              bounces
              horizontal
              contentContainerStyle={styles.pricingWrapper}
              showsHorizontalScrollIndicator={false}
            >
              <View style={styles.plansWrapper}>{renderedPlans}</View>
            </ScrollView>
          </View>
          <PaddedWrapper>
            <PrimaryButton
              label={buttonLabel.split(' ').slice(0, -2).join(' ')}
              onPress={onClickPurchase}
            />
          </PaddedWrapper>
        </View>
        <View style={styles.offerChip}>
          <StyledText style={{ color: colors.common.white }}>
            {selectedDiscount}% OFF
          </StyledText>
        </View>
      </View>
      <View style={styles.metaText}>
        <HighlightedText
          exactMatch
          color={colors.primary.blueShadesBlue_4}
          colorVariant="b2-m"
          coloredWords={footerHighlightedWords}
          text={`*${footerText}`}
          variant="b2-m"
        />
      </View>
    </ScrollView>
  );
};

export default OfferCard;

const PaddedWrapper = ({ children }: { children: React.ReactNode }) => {
  return <View style={{ paddingHorizontal: 16 }}>{children}</View>;
};
