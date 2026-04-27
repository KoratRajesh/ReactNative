import {
  TemplateDetails,
  TemplateProductsDetails,
} from '@api/v1/products/types';
import { StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { borderRadii, colors, dimensions } from '@foundation';
import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useMemo } from 'react';
import { Dimensions, ImageBackground, View } from 'react-native';
import { FlatList, ScrollView } from 'react-native-gesture-handler';
import { PriceCard } from '../../../Pricing/components';
import styles from './styles';
import type { Props } from './types';
const PricingItem = ({
  skus,
  onSelectPlan,
  selectedState,
  templateDetails,
  itemSelectorText,
}: Props) => {
  const type = skus[0].type;
  const groupType = useMemo(() => skus[0].groupType, [skus]);
  const hasAnyDiscountContent = useMemo(() => {
    return (
      skus?.some(
        (item) =>
          !!item?.lastPurchasedText || (item?.discountPercentage ?? 0) > 0
      ) ?? false
    );
  }, [skus]);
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
          forceShowDiscountWrapper={hasAnyDiscountContent}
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
  const renderPurchaseFlowHeader = useCallback(
    (templateDetails: TemplateDetails) => {
      return (
        <ImageBackground
          resizeMode="cover"
          imageStyle={{
            borderRadius: borderRadii.md,
          }}
          source={{
            uri: skus[0].itemDescUrl ?? '',
          }}
          style={{
            borderRadius: borderRadii.md,
            width: Dimensions.get('window').width - 40,
            paddingBottom: dimensions[8],
            aspectRatio: 1.2,
            alignSelf: 'center',
          }}
        >
          <StyledText
            variant="h4"
            style={{
              textAlign: 'center',
              color: colors.background.white,
              position: 'absolute',
              bottom: dimensions[5],
              marginHorizontal: dimensions[4],
            }}
          >
            {templateDetails?.otherMeta?.itemDescriptionText}
          </StyledText>
        </ImageBackground>
      );
    },
    [skus]
  );
  return (
    <ScrollView contentContainerStyle={styles.aiPlanInfoWrap}>
      {templateDetails.templateId === 'AI_COMPANION_TEMPLATE' ? (
        renderPurchaseFlowHeader(templateDetails)
      ) : (
        <FlatList
          contentContainerStyle={styles.aiHeaderInfoWrap}
          data={productsInfo}
          keyExtractor={(item) => item.productName}
          renderItem={renderItem}
          scrollEnabled={false}
        />
      )}
      <View style={styles.sepratorWrap}>
        <View style={styles.planTitleWrap}>
          <FastImage
            source={require('@images/match-recommendation-screen/heart-divider-blue.webp')}
            style={styles.heartDivider}
          />
          <StyledText style={styles.planText}>
            {itemSelectorText || 'Plan'}
          </StyledText>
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
