import { View } from 'react-native';
import { Show, StyledText } from '@components';
import { colors, dimensions, gradients } from '@foundation';
import { useMemo } from 'react';
import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import type { Props } from './types';
import { ScrollView } from 'react-native-gesture-handler';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PopularChip, PriceCard } from '../../../Pricing/components';
// import { TemplateProductsDetails } from '@api/v1/products/types';

const headerGradient = ['#EDF6FF', '#B5DDF7'];

const PricingItem = ({
  skus,
  onSelectPlan,
  selectedState,
  setHeight,
  templateDetails,
}: Props) => {
  const type = skus[0].type;
  const groupType = useMemo(() => skus[0].groupType, [skus]);

  const gradientColors =
    groupType === 'SUBSCRIPTION' ? gradients.tidalGradient : headerGradient;

  const { top } = useSafeAreaInsets();
  const wrapperStyles = {
    paddingTop: Math.max(top, dimensions[24]),
    paddingBottom: 40,
  };

  const selectedplan = selectedState.filter(
    (item) => item?.productDetails?.groupType === groupType
  );

  const renderedPlans = skus.map((item) => {
    const isItemSelected = selectedState.some(
      (plan) => plan.id === item.basePlanIdentifier
    );
    return (
      <View key={item.basePlanIdentifier}>
        <PriceCard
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

  const selectedplanHeaderImage =
    selectedplan.length > 0
      ? selectedplan[0]?.productDetails.itemDescUrl ?? ''
      : '';

  // const productsInfo = templateDetails.products ?? [];

  // const renderItem = ({
  //   item,
  //   index,
  // }: {
  //   item: TemplateProductsDetails;
  //   index: number;
  // }) => {
  //   const { heroAssetUrl, productDesc, productName } = item;
  //   return (
  //     <View>
  //       <LinearGradient
  //         style={styles.borderGradient}
  //         colors={
  //           index % 2 === 0 ? ['#BDD5E5', '#FFFFFF'] : ['#FFFFFF', '#BDD5E5']
  //         }
  //       />
  //       <View key={productName} style={styles.planHeaderInfoView}>
  //         <FastImage
  //           source={{ uri: heroAssetUrl }}
  //           style={styles.planHeaderInfoImage}
  //         />
  //         <View style={styles.productInfoWrap}>
  //           <StyledText style={styles.productName}>{productName}</StyledText>
  //           <StyledText
  //             style={{ color: colors.typography.onyx, textAlign: 'center' }}
  //           >
  //             {productDesc}
  //           </StyledText>
  //         </View>
  //       </View>
  //     </View>
  //   );
  // };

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
            <View style={{ paddingHorizontal: 20 }}>
              <StyledText variant="h4">
                {templateDetails?.otherMeta?.itemSelectorText ?? ''}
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
          </View>
        </ScrollView>
      </View>
    </>
    //<ScrollView contentContainerStyle={styles.aiPlanInfoWrap}>
    //   <FlatList
    //     contentContainerStyle={styles.aiHeaderInfoWrap}
    //     data={productsInfo}
    //     keyExtractor={(item) => item.productName}
    //     renderItem={renderItem}
    //     scrollEnabled={false}
    //     // ItemSeparatorComponent={() => (
    //     //   <View style={styles.productInfoListSeprator}>
    //     //     <PlusWithBgIcon
    //     //       color={colors.primary.yaleBlue}
    //     //       size={dimensions[10]}
    //     //       stroke={1}
    //     //     />
    //     //   </View>
    //     // )}
    //   />
    //   <View style={styles.bundleIncludesWrap}>
    //     <View style={styles.bundleIncludesTitleWrap}>
    //       <FastImage
    //         source={require('@images/match-recommendation-screen/heart-divider-blue.webp')}
    //         style={styles.heartDivider}
    //       />
    //       <StyledText style={styles.bundleIncludes}>Plan</StyledText>
    //       <FastImage
    //         source={require('@images/match-recommendation-screen/heart-divider-blue.webp')}
    //         style={styles.heartDivider}
    //       />
    //     </View>
    //     <PlanSection
    //       baseplans={skus}
    //       selectedPlan={selectedBasePlan}
    //       onClickPlan={onClickPlan}
    //     />
    //     {/* <FlatList
    //       horizontal
    //       contentContainerStyle={styles.productIncludesList}
    //       data={productsInfo}
    //       keyExtractor={(item) => item.productName}
    //       renderItem={renderIncludesItem}
    //       showsHorizontalScrollIndicator={false}
    //       ItemSeparatorComponent={() => (
    //         <View style={styles.productIncludesListSeprator} />
    //       )}
    //     /> */}
    //   </View>
    // </ScrollView>
  );
};

export default PricingItem;
