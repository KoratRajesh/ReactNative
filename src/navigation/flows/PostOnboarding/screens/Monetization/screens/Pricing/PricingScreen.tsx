import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Dimensions, Modal, View } from 'react-native';
import Carousel, { ICarouselInstance } from 'react-native-reanimated-carousel';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AnimatedLottieView from 'lottie-react-native';
import { getProducts } from 'react-native-iap';

import {
  BaseButton,
  ForwardIcon,
  ScreenFrame,
  Show,
  StyledText,
  TextButton,
} from '@components';

import { colors, dimensions } from '@foundation';
import styles from './styles';
import PricingItem from './components/PricingItem';
import type { Props } from './types';
import {
  Header,
  LoaderModal,
  Pagination,
  PaymentErrorModal,
  PaymentSuccessModal,
} from './components';
import { useFetchProducts, usePurchaseHandler } from '@hooks';
import { Baseplan, SKU } from '@types';
import { getPopularPlanIds, getUniqueSkus } from './utils';
import { AnalyticsManager, EventEnum } from '@managers';

const metaMap = [
  { title: 'Schmooze Premium', textButton: '' },
  {
    title: 'Supervibes',
    textButton: '★ Premium users get 5 supervibes per week',
  },
  {
    title: 'Compliments',
    textButton: '★ Premium users get 5 compliments per week',
  },
  {
    title: '2x memes',
    textButton: '★ Premium users get 2x memes daily',
  },
];

const PricingScreen = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyles = {
    paddingTop: Math.max(top, dimensions[12]),
  };

  const successLottieRef = useRef<AnimatedLottieView>(null);
  const errorLottieRef = useRef<AnimatedLottieView>(null);
  const loaderLottieRef = useRef<AnimatedLottieView>(null);
  const carouselRef = useRef<ICarouselInstance>(null);

  const { data } = useFetchProducts({});

  const [index, setIndex] = useState(0);
  const [selectedPlans, setSelectedPlans] = useState<
    { id: string; label: string; sku: SKU; isDisabled: boolean }[]
  >([]);

  const [successModalVisivle, setSuccessModalVisivle] = useState(false);
  const [isCarouselSwipeable, setIsCarouselSwipeable] = useState(
    route.params.isSwipeable
  );
  const [loading, setLoading] = useState(false);
  const [bulletYOffset, setBulletYOffset] = useState(0);
  const [errorModalVisivle, setErrorModalVisivle] = useState(false);
  const [isPlanChanged, setIsPlanChanged] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>();

  const logErrorEvents = (
    eventName: string,
    properties?: Record<string, string>
  ) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.PaymentFailedPopup,
      eventName,
      properties: properties ?? undefined,
    });
  };

  const logPurchaseScreenEvents = (
    eventName: string,
    properties?: Record<string, unknown>
  ) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.PurchaseOptionsScreen,
      eventName,
      properties: properties ?? undefined,
    });
  };

  const onError = (error: string) => {
    if (error) {
      setLoading(false);
      setErrorMessage(error);
      // setErrorModalVisivle(true);
    }
  };

  const { initiatePurchase, initiateSubscription } = usePurchaseHandler(
    selectedPlans[index],
    () => setLoading(false),
    onError
  );

  const setHeight = (height: number) => {
    setBulletYOffset(height);
  };

  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) {
      if (route.params.onSuccess && isPlanChanged) {
        route.params.onSuccess(
          selectedPlans[index].sku.groupType,
          `You bought ${selectedPlans[index].label.slice(4)}`
        );
      }
      navigation.goBack();
    }
  };

  const orderedList = useMemo(() => {
    return data
      ? [
          data['SUBSCRIPTION'].sort(
            (a, b) => a.baseplans[0].price - b.baseplans[0].price
          ),
          data['SUPERLIKE'],
          data['COMPLIMENT'],
          data['TWO_X_MEMES'],
        ]
      : [];
  }, [data]);

  const initialIndex = useMemo(
    () =>
      orderedList.length > 0
        ? orderedList.findIndex(
            (group) => group[0]?.groupType === route.params.groupType
          )
        : -1,
    [orderedList, route.params.groupType]
  );

  useEffect(() => {
    if (initialIndex >= 0) {
      setIndex(initialIndex);
    }
  }, [initialIndex]);

  useEffect(() => {
    const { popularPlanIds } = getPopularPlanIds(orderedList);
    setSelectedPlans(popularPlanIds);
  }, [orderedList]);

  useEffect(() => {
    if (data) {
      const uniqueSkus = getUniqueSkus(data);
      getProducts({ skus: uniqueSkus.consumable });
    }
  }, [data]);

  const onSelectPlan = useCallback(
    (plan: Baseplan, label: string, sku: SKU) => {
      const { validityCount, validityType } = getMetricsFromLabel(label);
      logPurchaseScreenEvents('Appeared', {
        validityCount,
        validityType,
        groupType: selectedPlans[index].sku.groupType,
      });
      setSelectedPlans((prevData) => {
        const newData = [...prevData];
        newData[index] = {
          id: plan.id,
          label,
          sku,
          isDisabled: plan.isDisabled,
        };
        return newData;
      });
    },
    [index, selectedPlans]
  );

  const onPressPurchase = useCallback(() => {
    setIsPlanChanged(true);
    const { validityCount, validityType } = getMetricsFromLabel(
      selectedPlans[index].label
    );
    logPurchaseScreenEvents('Buy Button', {
      groupType: selectedPlans[index].sku.groupType,
      validityCount,
      validityType,
    });
    // setIsPlanChanged(true);
    setLoading(true);
    const currentPlan = selectedPlans[index];
    if (currentPlan.sku.type === 'SUBSCRIPTION') {
      initiateSubscription(currentPlan.sku.skuId, currentPlan.id);
    } else {
      initiatePurchase(currentPlan.sku.skuId);
    }
  }, [index, initiatePurchase, initiateSubscription, selectedPlans]);

  const getMetricsFromLabel = (label: string) => {
    const metrics = label.split(' ');
    if (metrics[1] == 'Lifetime') {
      return { validityCount: Infinity, validityType: 'Lifetime' };
    } else {
      return { validityCount: parseInt(metrics[1]), validityType: metrics[2] };
    }
  };
  useEffect(() => {
    if (selectedPlans[index])
      logPurchaseScreenEvents('Scroll through Options', {
        groupType: selectedPlans[index].sku.groupType,
      });
  }, [index, selectedPlans]);
  return (
    <ScreenFrame colors={[colors.white, colors.white]}>
      <View style={styles.wrapper}>
        <Carousel
          ref={carouselRef}
          pagingEnabled
          data={orderedList}
          defaultIndex={initialIndex >= 0 ? initialIndex : 0}
          enabled={isCarouselSwipeable}
          vertical={false}
          width={Dimensions.get('screen').width}
          panGestureHandlerProps={{
            activeOffsetX: [-10, 10],
          }}
          renderItem={({ item }) => (
            <PricingItem
              selectedState={selectedPlans}
              setButtonLabel={onSelectPlan}
              setHeight={setHeight}
              sku={item}
            />
          )}
          onProgressChange={(_, absoluteProgress: number) => {
            if (
              carouselRef.current &&
              (absoluteProgress > 0.5 ||
                carouselRef.current?.getCurrentIndex() === 0)
            ) {
              setIndex(carouselRef.current.getCurrentIndex());
            }
          }}
        />
        <View style={[styles.header, wrapperStyles]}>
          <Header
            navigateToPrevScreen={navigateToPrevScreen}
            title={metaMap[index].title}
          />
        </View>
        <Show when={isCarouselSwipeable}>
          <View
            style={[
              styles.paginationContainer,
              {
                position: 'absolute',
                left:
                  Dimensions.get('window').width / 2 -
                  orderedList.length * ((orderedList.length - 1) * 2.5),
                top: bulletYOffset - 25,
              },
            ]}
          >
            {Array.from({ length: orderedList.length }, (_, k) => k).map(
              (num, i) => (
                <Pagination
                  key={num}
                  backgroundColor={colors.greenAccent}
                  currentIndex={index}
                  index={i}
                />
              )
            )}
          </View>
        </Show>
      </View>
      <View style={styles.buttonWrapper}>
        <Show
          when={
            selectedPlans[index]
              ? selectedPlans[index].sku.type != 'CONSUMABLE'
              : false
          }
        >
          <StyledText
            variant="b2-m"
            style={{
              color: colors.onyxBlue,
              textAlign: 'center',
              marginVertical: 20,
            }}
          >
            This is a recurring subscription that you can cancel anytime
          </StyledText>
        </Show>
        <BaseButton
          isLoading={loading}
          variant="white"
          isDisabled={
            loading || selectedPlans[index]
              ? selectedPlans[index].isDisabled
              : false
          }
          label={
            selectedPlans[index]?.isDisabled
              ? 'Your plan is currently active'
              : selectedPlans[index]?.label ?? ''
          }
          onPress={onPressPurchase}
        />
        <Show when={!isCarouselSwipeable}>
          <View style={{ alignSelf: 'center' }}>
            {/* Notes: 1. Show the button, only when premium not Bought */}
            <TextButton
              colorScheme="blue"
              icon={index > 0 ? <ForwardIcon /> : null}
              label={metaMap[index].textButton}
              size="md"
              onPress={() => {
                logPurchaseScreenEvents('Open Premium Purchase Screen', {
                  via: selectedPlans[index].sku.groupType,
                });
                setIsCarouselSwipeable(true);
                carouselRef.current?.scrollTo({ index: 0 });
              }}
            />
          </View>
        </Show>
      </View>

      {/* error modal */}
      {/* {errorModalVisivle ? <View style={styles.errorModal} /> : null} */}
      <PaymentErrorModal
        ref={errorLottieRef}
        errorMessage={errorMessage as string}
        isModalVisible={errorModalVisivle}
        onShow={() => errorLottieRef.current?.play()}
        onClose={() => {
          logErrorEvents('Retry Button', {
            groupType: selectedPlans[index].sku.groupType,
            reason: errorMessage as string,
          });
          setIsPlanChanged(false);
          setErrorModalVisivle(false);
          setErrorMessage(undefined);
        }}
      />

      {/* success modal */}
      <Modal
        transparent
        animationType="fade"
        visible={successModalVisivle}
        onDismiss={() => navigateToPrevScreen()}
        onShow={() => successLottieRef.current?.play()}
      >
        <PaymentSuccessModal
          ref={successLottieRef}
          onAnimationFinish={() => {
            setSuccessModalVisivle(false);
          }}
        />
      </Modal>
      {/* loader modal */}

      <Modal
        transparent
        animationType="fade"
        visible={loading}
        onShow={() => loaderLottieRef.current?.play()}
        onDismiss={() => {
          if (!errorMessage) {
            const { validityCount, validityType } = getMetricsFromLabel(
              selectedPlans[index].label
            );
            AnalyticsManager.logEvent({
              eventType: EventEnum.PaymentSuccessPopup,
              eventName: 'Appeared',
              properties: {
                validityCount,
                validityType,
                groupType: selectedPlans[index].sku.groupType,
              },
            });
            setSuccessModalVisivle(true);
          } else {
            logErrorEvents('Appeared', {
              groupType: selectedPlans[index].sku.groupType,
              reason: errorMessage,
            });
            setErrorModalVisivle(true);
          }
        }}
      >
        <LoaderModal ref={loaderLottieRef} />
      </Modal>
    </ScreenFrame>
  );
};

export default PricingScreen;

/**
 * 
  const verifyPurchase = useCallback(
    async (purchase: SubscriptionPurchase | ProductPurchase) => {
      const response = await mutateAsync({
        payload: {
          product_details: {
            base_plan_identifier: selectedPlans[index].id,
            product_sku_id: selectedPlans[index].sku.skuId,
            product_type: selectedPlans[index].sku.type,
          },
          transaction_details: {
            product_id: purchase.productId,
            transaction_date: purchase.transactionDate,
            transaction_id: purchase.transactionId,
          },
        },
      });
      return response;
    },
    [index, mutateAsync, selectedPlans]
  );
  const handlePayment = useCallback(
    async (purchase: SubscriptionPurchase | ProductPurchase) => {
      const receipt = purchase.transactionReceipt;
      if (receipt) {
        const response = await verifyPurchase(purchase);
        if (response.success) {
          try {
            await finishTransaction({
              purchase,
              isConsumable: true,
            });
          } catch (e) {
            console.log('finish transaction error', e);
          }
        }
        console.log('receipt', receipt[1]);
      }
    },
    [finishTransaction, verifyPurchase ]
  );
  const handlePaymentError = (error: PurchaseError) => {
    console.log(error);
  };

  useEffect(() => {
    let purchaseSubscription = null as EmitterSubscription | null;
    let purchaseErrorSubscription = null as EmitterSubscription | null;

    if (Platform.OS === 'android') {
      flushFailedPurchasesCachedAsPendingAndroid()
        .catch((e) => {
          console.log('flushing error', e);
        })
        .then(() => {
          purchaseSubscription = purchaseUpdatedListener((purchase) =>
            handlePayment(purchase)
          );
          purchaseErrorSubscription = purchaseErrorListener((error) =>
            handlePaymentError(error)
          );
        });
    } else {
      purchaseSubscription = purchaseUpdatedListener((purchase) =>
        handlePayment(purchase)
      );
      purchaseErrorSubscription = purchaseErrorListener((error) =>
        handlePaymentError(error)
      );
    }
    return () => {
      purchaseSubscription?.remove();
      purchaseErrorSubscription?.remove();
    };
  }, [handlePayment]);

  const initiatePurchase = (skuId) => {
    const itemSkus = Platform.OS === 'ios' ? { sku: skuId } : { skus: [skuId] };
    const uuid = Crypto.randomUUID();
    requestPurchase({ appAccountToken: uuid, ...itemSkus });
  };

  const initiateSubscription = async (skuId: string, basePlanId: string) => {
    const subscriptions = await getSubscriptions({ skus: [skuId] });
    if (Platform.OS === 'android') {
      const subscription = subscriptions[0] as SubscriptionAndroid;
      const offerToken = subscription.subscriptionOfferDetails.filter(
        (item) => item.basePlanId === basePlanId
      )[0].offerToken;
      requestSubscription({
        sku: skuId,
        subscriptionOffers: [{ offerToken, sku: skuId }],
        obfuscatedAccountIdAndroid: `1234`,
        obfuscatedProfileIdAndroid: userId?.toString(),
      });
    } else if (Platform.OS === 'ios') {
      console.log({ userId });
      const uuid = Crypto.randomUUID();
      console.log(uuid);
      await requestSubscription({
        sku: skuId,
        appAccountToken: uuid,
      });
    }
  };

 */
