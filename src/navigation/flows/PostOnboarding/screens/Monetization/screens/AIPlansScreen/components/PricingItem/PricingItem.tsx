import { TemplateProductsDetails } from '@api/v1/products/types';
import { Show, StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { colors } from '@foundation';
import { LinearGradient } from 'expo-linear-gradient';
import { useMemo } from 'react';
import { View } from 'react-native';
import { FlatList, ScrollView } from 'react-native-gesture-handler';
import { PopularChip, PriceCard } from '../../../Pricing/components';
import styles from './styles';
import type { Props } from './types';

const PricingItem = ({
  skus,
  onSelectPlan,
  selectedState,
  templateDetails,
}: Props) => {
  const type = skus[0].type;
  const groupType = useMemo(() => skus[0].groupType, [skus]);
  const renderedPlans = skus.map((item) => {
    const isItemSelected = selectedState.some(
      (plan) => plan.id === item.basePlanIdentifier
    );
    return (
      <View key={item.basePlanIdentifier}>
        <PriceCard
          isOfferActive
          discountText={item.discountText}
          flow="pricing"
          groupType={groupType}
          isSelected={isItemSelected}
          plan={item}
          type={type}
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
        <Show when={item.isPopular}>
          <View style={styles.popularWrapper}>
            <PopularChip />
          </View>
        </Show>
      </View>
    );
  });

  const productsInfo = templateDetails.products ?? [];

  const renderItem = ({
    item,
    index,
  }: {
    item: TemplateProductsDetails;
    index: number;
  }) => {
    const { heroAssetUrl, productDesc, productName } = item;
    return (
      <View>
        <LinearGradient
          style={styles.borderGradient}
          colors={
            index % 2 === 0 ? ['#BDD5E5', '#FFFFFF'] : ['#FFFFFF', '#BDD5E5']
          }
        />
        <View key={productName} style={styles.planHeaderInfoView}>
          <FastImage
            source={{ uri: heroAssetUrl }}
            style={styles.planHeaderInfoImage}
          />
          <View style={styles.productInfoWrap}>
            <StyledText style={styles.productName}>{productName}</StyledText>
            <StyledText
              style={{ color: colors.typography.onyx, textAlign: 'center' }}
            >
              {productDesc}
            </StyledText>
          </View>
        </View>
      </View>
    );
  };

  return (
    <ScrollView contentContainerStyle={styles.aiPlanInfoWrap}>
      <FlatList
        contentContainerStyle={styles.aiHeaderInfoWrap}
        data={productsInfo}
        keyExtractor={(item) => item.productName}
        renderItem={renderItem}
        scrollEnabled={false}
      />
      <View style={styles.sepratorWrap}>
        <View style={styles.planTitleWrap}>
          <FastImage
            source={require('@images/match-recommendation-screen/heart-divider-blue.webp')}
            style={styles.heartDivider}
          />
          <StyledText style={styles.planText}>Plan</StyledText>
          <FastImage
            source={require('@images/match-recommendation-screen/heart-divider-blue.webp')}
            style={styles.heartDivider}
          />
        </View>
        <View style={{ alignItems: 'center' }}>
          <ScrollView
            bounces
            horizontal
            contentContainerStyle={styles.pricingWrapper}
            showsHorizontalScrollIndicator={false}
          >
            <View style={styles.plansWrapper}>{renderedPlans}</View>
          </ScrollView>
        </View>
      </View>
    </ScrollView>
  );
};

export default PricingItem;
