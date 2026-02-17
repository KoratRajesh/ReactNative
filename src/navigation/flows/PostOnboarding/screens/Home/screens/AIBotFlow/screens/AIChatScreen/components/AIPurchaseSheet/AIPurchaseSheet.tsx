import { AnalyticsManager, EventEnum } from '@managers';
import { Pressable, View } from 'react-native';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useFetchInitData, useFetchSingleFlowProducts } from '@hooks';

import FastImage from '@d11/react-native-fast-image';
import { ProductDetails } from '@api/v1/products/types';
import { ProductFlow } from '@hooks/products/useFetchAllFlowsProducts';
import { Props } from './types';
import { StyledText } from '@components';
import { fetchProducts } from 'react-native-iap';
import styles from './styles';
import { usePurchaseHandler } from '@navigation/flows/PostOnboarding/screens/Monetization/hooks';

const flowNameMap = {
  rant: ProductFlow.RantAiGift,
  roast: ProductFlow.RoastAiGift,
  sexualWellness: ProductFlow.SexualWellnessAiGift,
  //cupid: 'CUPID_AI',
};

const AIPurchaseSheet = ({
  currentPersona,
  onPurchaseFailure,
  onPurchaseStart,
  onPurchaseSuccess,
}: Props) => {
  const { data: aiPlans } = useFetchSingleFlowProducts({
    flowName: flowNameMap[currentPersona],
  });
  const aiProducts = useMemo(() => {
    const flow = flowNameMap[currentPersona];
    const screens = aiPlans?.data?.flowDetails?.[flow] ?? [];
    return screens[0]?.productDetails ?? null;
  }, [aiPlans, currentPersona]);

  const { data: aiBotData } = useFetchInitData({
    select: (data) => data.aiBotData,
  });

  const [currentPlan, setCurrentPlan] = useState<ProductDetails>();

  const { initiatePurchase } = usePurchaseHandler(
    {
      baseplanId: currentPlan?.basePlanIdentifier ?? '',
      skuId: currentPlan?.productSkuId ?? '',
      skuType: 'CONSUMABLE',
    },
    'ai',
    () =>
      onPurchaseSuccess(getGroupTypeFromSkuId(currentPlan?.productSkuId ?? '')),
    onPurchaseFailure,
    'AI chatbot'
  );

  useEffect(() => {
    if (aiProducts) {
      fetchProducts({ skus: aiProducts.map((item) => item.productSkuId) });
    }
  }, [aiProducts, currentPersona]);

  const getGroupTypeFromSkuId = useCallback(
    (skuId: string) => {
      const sku = aiProducts?.find((item) => item.productSkuId === skuId);
      if (!sku) return '';
      return sku.groupType;
    },
    [aiProducts]
  );
  const startPurchase = useCallback(
    async (plan: ProductDetails) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.AIGiftOptionBottomSheet,
        eventName: 'Purchase option selected',
        properties: {
          ai_gift_option: plan.basePlanIdentifier,
          type_of_chat: currentPersona,
          source: 'AI chatbot',
          price: plan.price,
        },
      });
      onPurchaseStart();
      setCurrentPlan(plan);
      setTimeout(() => {
        initiatePurchase(plan.productSkuId, plan.offerIdentifier);
      }, 100);
    },
    [currentPersona, initiatePurchase, onPurchaseStart]
  );

  const renderedProducts = aiProducts?.map((plan) => {
    return (
      <Pressable
        key={plan.basePlanIdentifier}
        style={styles.plan}
        onPress={() => startPurchase(plan)}
      >
        <FastImage
          source={{ uri: plan.itemDescUrl ?? '' }}
          style={styles.img}
        />
        <View style={styles.chip}>
          <StyledText
            style={styles.pricetext}
            variant="b2-m"
          >{`${plan.price}₹`}</StyledText>
        </View>
      </Pressable>
    );
  });

  return (
    <View style={styles.wrapper}>
      <View style={styles.textWrapper}>
        <FastImage
          source={require('@images/ai-bot-screen/gift-icon.webp')}
          style={styles.giftIcon}
        />
        <StyledText style={styles.text} variant="h3">
          {aiBotData?.purchaseSheetTextMap[currentPersona] ?? ''}
        </StyledText>
      </View>
      <View style={styles.planWrapper}>{renderedProducts}</View>
    </View>
  );
};

export default AIPurchaseSheet;
