import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { ScrollView } from 'react-native-gesture-handler';

import { BaseButton, Show, StyledText } from '@components';

import { PopularChip, PriceCard } from '../../../Pricing/components';

import styles from './styles';
import { Props } from './types';
import { LinearGradient } from 'expo-linear-gradient';
import { useMemo } from 'react';
import { colors } from '@foundation';

const OFFER_END_DATE = '2025-02-14';
const OFFER_END_DISPLAY_DATE = '14/02/25';

const OfferCard = ({
  baseplans,
  buttonLabel,
  footerText,
  groupType,
  onClickPlan,
  onClickPurchase,
  selectedPlan,
  gifUri,
  title,
  selectedDiscount,
}: Props) => {
  const type = groupType === 'SUBSCRIPTION' ? 'SUBSCRIPTION' : 'CONSUMABLE';
  const isTodayBefore14Feb = useMemo(() => {
    const today = new Date();
    const targetDate = new Date(OFFER_END_DATE);
    return today <= targetDate;
  }, []);

  const renderedPlans = baseplans.map((item) => {
    const isItemSelected = selectedPlan?.id === item.id;

    return (
      <View key={item.id}>
        <PriceCard
          flow="offer"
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

  const headerTitle = useMemo(() => {
    if (groupType === 'SUBSCRIPTION' && isTodayBefore14Feb) {
      return `VALENTINE'S DAY SPECIAL`;
    }
    return `ONLY FOR YOU ❤️`;
  }, [groupType, isTodayBefore14Feb]);

  return (
    <ScrollView contentContainerStyle={{ paddingTop: 12 }}>
      <View style={styles.wrapper}>
        <StyledText style={styles.text} variant="b-ultra">
          {headerTitle}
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
              <StyledText style={styles.text}>{title}</StyledText>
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
            <BaseButton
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
        <StyledText variant="b2-m">*{footerText}</StyledText>
      </View>
    </ScrollView>
  );
};

export default OfferCard;

const PaddedWrapper = ({ children }: { children: React.ReactNode }) => {
  return <View style={{ paddingHorizontal: 16 }}>{children}</View>;
};
