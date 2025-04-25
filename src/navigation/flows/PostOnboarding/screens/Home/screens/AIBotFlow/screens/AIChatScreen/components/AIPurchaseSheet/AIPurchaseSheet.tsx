import { AnalyticsManager, EventEnum } from '@managers';
import { Baseplan, InitData, SKU, VisibleOn } from '@types';
import { Pressable, View } from 'react-native';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useFetchInitData, useFetchProducts } from '@hooks';

import FastImage from 'react-native-fast-image';
import { Props } from './types';
import { StyledText } from '@components';
import { getProducts } from 'react-native-iap';
import styles from './styles';
import usePurchaseHandlerv2 from '@navigation/flows/PostOnboarding/screens/Monetization/hooks/usePurchaseHandlerv2';
import { queryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { usePurchaseHandler } from '@navigation/flows/PostOnboarding/screens/Monetization/hooks';

const personaVisibleOnMap = {
  rant: 'RANT_AI',
  roast: 'ROAST_AI',
  cupid: 'CUPID_AI',
  sexualWellness: 'SEXUAL_WELLNESS_AI',
};

const AIPurchaseSheet = ({
  currentPersona,
  onPurchaseFailure,
  onPurchaseStart,
  onPurchaseSuccess,
}: Props) => {
  const { data: productsData } = useFetchProducts({});

  const { data: aiBotData } = useFetchInitData({
    select: (data) => data.aiBotData,
  });

  const [currentPlan, setCurrentPlan] = useState<Baseplan>();
  const initData: InitData | undefined = queryClient.getQueryData(
    QueryKeyGenerator.InitData()
  );
  const purchaseHandlerv2 = usePurchaseHandlerv2(
    {
      baseplanId: currentPlan?.id ?? '',
      skuId: currentPlan?.skuId ?? '',
      skuType: 'CONSUMABLE',
    },
    'ai',
    () => onPurchaseSuccess(getGroupTypeFromSkuId(currentPlan?.skuId ?? '')),
    onPurchaseFailure
  );
  const purchaseHandlerv1 = usePurchaseHandler(
    {
      baseplanId: currentPlan?.id ?? '',
      skuId: currentPlan?.skuId ?? '',
      skuType: 'CONSUMABLE',
    },
    'ai',
    () => onPurchaseSuccess(getGroupTypeFromSkuId(currentPlan?.skuId ?? '')),
    onPurchaseFailure
  );
  const purchaseHandler = initData?.isRevenuecatEnabled
    ? purchaseHandlerv2
    : purchaseHandlerv1;
  const { initiatePurchase } = purchaseHandler;
  const chatroomProducts: SKU[] = useMemo(() => {
    if (!productsData || !currentPersona) return [];
    const selectedPersona: VisibleOn = personaVisibleOnMap[currentPersona];
    if (!selectedPersona) return [];
    const skus = Object.values(productsData.data)
      .flat()
      .filter((item) => item.visibleOn.includes(selectedPersona));

    return skus;
  }, [currentPersona, productsData]);

  useEffect(() => {
    if (productsData && chatroomProducts) {
      getProducts({ skus: chatroomProducts.map((item) => item.skuId) });
    }
  }, [chatroomProducts, productsData]);

  const baseplans = useMemo(() => {
    if (!chatroomProducts) return [];
    const allPlans = chatroomProducts
      .map((product) => product.baseplans)
      .flat()
      .sort((a, b) => a.price - b.price);
    return allPlans;
  }, [chatroomProducts]);

  const getGroupTypeFromSkuId = useCallback(
    (skuId: string) => {
      const sku = chatroomProducts.find((item) => item.skuId === skuId);
      if (!sku) return '';
      return sku.groupType;
    },
    [chatroomProducts]
  );
  const startPurchase = useCallback(
    async (plan: Baseplan) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.AIGiftOptionBottomSheet,
        eventName: 'Purchase option selected',
        properties: {
          ai_gift_option: plan.id,
          type_of_chat: currentPersona,
        },
      });
      onPurchaseStart();
      setCurrentPlan(plan);
      setTimeout(() => {
        initiatePurchase(plan.skuId);
      }, 100);
    },
    [currentPersona, initiatePurchase, onPurchaseStart]
  );

  const renderedProducts = baseplans.map((plan) => {
    return (
      <Pressable
        key={plan.id}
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
