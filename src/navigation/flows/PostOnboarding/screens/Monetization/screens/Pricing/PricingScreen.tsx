import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Dimensions, Modal, Platform, Pressable, View } from 'react-native';
import Carousel, { ICarouselInstance } from 'react-native-reanimated-carousel';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AnimatedLottieView from 'lottie-react-native';
import { getProducts } from 'react-native-iap';

import {
  BaseButton,
  BottomSheet,
  BottomSheetRef,
  ForwardIcon,
  ScreenFrame,
  ShareIcon,
  Show,
  StyledText,
  TextButton,
} from '@components';

import { colors, dimensions } from '@foundation';
import styles from './styles';
import PricingItem from './components/PricingItem';
import type { Props, SelectedPlan } from './types';
import {
  Header,
  LoaderModal,
  Pagination,
  PaymentErrorModal,
  PaymentPendingModal,
  PaymentSuccessModal,
  ReadReceiptsInfoSheet,
  TermsOfUseModal,
} from './components';
import {
  useFetchAvailableItems,
  useFetchInitData,
  useFetchProducts,
  useInitDataMutation,
  useSendFacebookEventMutation,
  useUserDetailsQuery,
} from '@hooks';
import { Baseplan, SKU } from '@types';
import {
  getPopularPlanIds,
  getUniqueSkus,
  sortPlansByPopularity,
} from './utils';
import { AnalyticsManager, EventEnum } from '@managers';
import { PauseInfoModal } from '@navigation/flows/Common';
import { InviteConnectionsBottomSheet } from '@navigation/flows/PostOnboarding/components';
import { usePurchaseHandler } from '../../hooks';

const PricingScreen = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyles = {
    paddingTop: Math.max(top, dimensions[12]),
  };

  // Reference to the success animation
  const successLottieRef = useRef<AnimatedLottieView>(null);

  // Reference to the error animation
  const errorLottieRef = useRef<AnimatedLottieView>(null);

  // Reference to the pending animation
  const pendingLottieRef = useRef<AnimatedLottieView>(null);

  // Reference to the loader animation
  const loaderLottieRef = useRef<AnimatedLottieView>(null);

  // Reference to the carousel component
  const carouselRef = useRef<ICarouselInstance>(null);

  // Reference to the invite bottom sheet component
  const inviteBottomSheetRef = useRef<BottomSheetRef>(null);

  // Reference to readReceipts bottom sheet component
  const readReceiptsBottomSheetRef = useRef<BottomSheetRef>(null);

  // Reference to track if user attempted to buy anything, we could have used the state isPlanChanged, but in case of payment failures, it won't be useful
  const purchaseTrackerRef = useRef(false);

  // Flag to check if data is transformed
  const isDataTransformed = useRef(false);

  const { data } = useFetchProducts({});
  const { data: hasPremium } = useFetchAvailableItems({
    select: (data) => data.hasPremium,
  });

  const [index, setIndex] = useState(0);
  const [selectedPlans, setSelectedPlans] = useState<SelectedPlan[]>([]);

  const [pendingModalVisivle, setPendingModalVisivle] = useState(false);
  const [errorModalVisivle, setErrorModalVisivle] = useState(false);
  const [successModalVisivle, setSuccessModalVisivle] = useState(false);
  const openSuccessModal = useCallback(() => setSuccessModalVisivle(true), []);
  const closeSuccessModal = useCallback(
    () => setSuccessModalVisivle(false),
    []
  );

  const [termsOfUseVisible, setTermsOfUseVisible] = useState(false);
  const openTermsOfUseModal = useCallback(() => setTermsOfUseVisible(true), []);
  const closeTermsOfUseModal = useCallback(
    () => setTermsOfUseVisible(false),
    []
  );

  const [isCarouselSwipeable, setIsCarouselSwipeable] = useState(
    route.params.isSwipeable
  );
  const [loading, setLoading] = useState(false);
  const startLoading = useCallback(() => setLoading(true), []);
  const stopLoading = useCallback(() => setLoading(false), []);

  const [bulletYOffset, setBulletYOffset] = useState(0);
  const [isPlanChanged, setIsPlanChanged] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>();
  const [errorCode, setErrorCode] = useState<string>();

  const { data: showPriceWhilePurchase } = useFetchInitData({
    select: (data) => data.showPriceWhilePurchase,
  });
  const { data: userAppConfig } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });

  const { mutate: initMutate } = useInitDataMutation();

  const { mutate: facebookMutate } = useSendFacebookEventMutation({});

  const [showPauseModal, setShowPauseModal] = useState(false);

  const { data: userData } = useUserDetailsQuery({
    select: (data) => ({ pauseStatus: data.pauseStatus, gender: data.gender }),
  });

  const logErrorEvents = useCallback(
    (eventName: string, properties?: Record<string, string>) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.PaymentFailedPopup,
        eventName,
        properties: properties ?? undefined,
      });
    },
    []
  );

  const logPurchaseScreenEvents = useCallback(
    (eventName: string, properties?: Record<string, string | number>) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.PurchaseOptionsScreen,
        eventName,
        properties: properties ?? undefined,
      });
    },
    []
  );

  const metaMap = useMemo(() => {
    const list = [
      { title: 'Schmooze Premium', textButton: '' },
      {
        title: 'Supervibes',
        textButton: '★ Premium users get 5 supervibes per week',
      },
      {
        title: 'Compliments',
        textButton: '★ Premium users get 2 compliments per week',
      },
      {
        title: '2x memes',
        textButton: '★ Premium users get 2x memes daily',
      },
      {
        title: 'Read receipts',
        textButton: '',
      },
    ];
    if (!data) return list;

    return list;
  }, [data]);

  const getMetricsFromLabel = useCallback((label: string) => {
    const metrics = label.split(' ');
    if (metrics[1] == 'Lifetime') {
      return { validityCount: 10000, validityType: 'Lifetime' };
    } else {
      return { validityCount: parseInt(metrics[1]), validityType: metrics[2] };
    }
  }, []);

  const sentEventRef = useRef(false);

  const sendEvents = useCallback(() => {
    if (
      userAppConfig &&
      !sentEventRef.current &&
      !userAppConfig.adEvents['payment_event_sent']
    ) {
      sentEventRef.current = true;
      initMutate({
        adEvents: {
          ...userAppConfig.adEvents,
          payment_event_sent: true,
        },
      });
      if (
        userAppConfig.activityDateSet.length <= 2 &&
        !userAppConfig.adEvents['d01_payment_event_sent']
      ) {
        facebookMutate({
          eventName: 'd01_paid_user',
        });
        facebookMutate({
          eventName: 'purchased_in_app',
        });
        AnalyticsManager.registerAdsEvent('d01_paid_user');
        AnalyticsManager.registerAdsEvent('purchased_in_app');

        if (userData?.gender != 'Non-Binary') {
          facebookMutate({
            eventName: `d01_${userData?.gender}_paid_user`,
          });
          AnalyticsManager.registerAdsEvent(
            `d01_${userData?.gender}_paid_user`.toLowerCase()
          );
          facebookMutate({
            eventName: `${userData?.gender}_purchased_in_app`,
          });
          AnalyticsManager.registerAdsEvent(
            `${userData?.gender}_purchased_in_app`.toLowerCase()
          );
        }
      } else {
        facebookMutate({
          eventName: 'purchased_in_app',
        });
        AnalyticsManager.registerAdsEvent('purchased_in_app');
        facebookMutate({
          eventName: `${userData?.gender}_purchased_in_app`,
        });
        AnalyticsManager.registerAdsEvent(
          `${userData?.gender}_purchased_in_app`.toLowerCase()
        );
      }
    }
  }, [facebookMutate, initMutate, userAppConfig, userData?.gender]);

  const onError = useCallback(
    (error: string, pending: boolean, errorCode: string) => {
      if (error) {
        stopLoading();
        if (pending) {
          setPendingModalVisivle(true);
          logErrorEvents('Payment pending', {
            groupType: selectedPlans[index].sku.groupType,
            reason: error ?? '',
            errorCode,
          });
          return;
        }
        setErrorMessage(error);
        setErrorCode(errorCode);
        logErrorEvents('Appeared', {
          groupType: selectedPlans[index].sku.groupType,
          reason: error ?? '',
          errorCode,
        });
        if (errorCode !== 'E_USER_CANCELLED') {
          setErrorModalVisivle(true);
        } else {
          purchaseTrackerRef.current = false;
          setIsPlanChanged(false);
          setErrorModalVisivle(false);
          setErrorMessage(undefined);
          setErrorCode(undefined);
        }
      }
    },
    [index, logErrorEvents, selectedPlans, stopLoading]
  );

  const onSuccess = useCallback(() => {
    stopLoading();
    const { validityCount, validityType } = getMetricsFromLabel(
      selectedPlans[index].label
    );
    sendEvents();
    AnalyticsManager.logEvent({
      eventType: EventEnum.PaymentSuccessPopup,
      eventName: 'Appeared',
      properties: {
        validityCount,
        validityType,
        groupType: selectedPlans[index].sku.groupType,
      },
    });
    openSuccessModal();
  }, [
    getMetricsFromLabel,
    index,
    openSuccessModal,
    selectedPlans,
    sendEvents,
    stopLoading,
  ]);

  const onSuccessAnimationFinish = () => {
    closeSuccessModal();
    setTimeout(() => {
      navigateToPrevScreen();
    }, 200);
  };

  const { initiatePurchase, initiateSubscription } = usePurchaseHandler(
    {
      baseplanId: selectedPlans[index] ? selectedPlans[index].id : '',
      skuId: selectedPlans[index] ? selectedPlans[index].sku.skuId : '',
      skuType: selectedPlans[index] ? selectedPlans[index].sku.type : '',
    },
    'normal',
    onSuccess,
    onError
  );

  const setHeight = (height: number) => {
    setBulletYOffset(height);
  };

  const navOnSuccess = useCallback(() => {
    if (route.params.onSuccess) {
      route.params.onSuccess(
        selectedPlans[index].sku.groupType,
        `You bought ${selectedPlans[index].label.slice(4)}`,
        purchaseTrackerRef.current
      );
    }
  }, [index, route.params, selectedPlans]);

  const navigateToPrevScreen = useCallback(() => {
    if (navigation.canGoBack()) {
      if (isPlanChanged) {
        navOnSuccess();
      } else {
        const { groupType, isSwipeable } = route.params;
        if (groupType === 'COMPLIMENT' && !isSwipeable) {
          navOnSuccess();
        }
      }
      navigation.goBack();
    }
  }, [isPlanChanged, navOnSuccess, navigation, route.params]);

  const orderedList: SKU[][] = useMemo(() => {
    if (!data) return [];
    const listToReturn: SKU[][] = [];

    listToReturn.push(
      sortPlansByPopularity(
        data.data['SUBSCRIPTION'].sort(
          (a, b) => a.baseplans[0].price - b.baseplans[0].price
        )
      )
    );

    listToReturn.push(sortPlansByPopularity(data.data['SUPERLIKE']));
    listToReturn.push(sortPlansByPopularity(data.data['COMPLIMENT']));
    listToReturn.push(sortPlansByPopularity(data.data['TWO_X_MEMES']));

    if (userAppConfig && userAppConfig.firstChatroomId !== 'NA') {
      listToReturn.push(sortPlansByPopularity(data.data['READ_RECEIPT']));
    }

    return listToReturn;
  }, [data, userAppConfig]);

  const initialIndex = useMemo(() => {
    return orderedList.length > 0
      ? orderedList.findIndex(
          (group) =>
            group[0]?.groupType === route.params.groupType &&
            group[0].availableOn != 'FREE_PREMIUM'
        )
      : -1;
  }, [orderedList, route.params.groupType]);

  useEffect(() => {
    if (initialIndex >= 0) {
      setIndex(initialIndex);
    }
  }, [initialIndex]);

  useEffect(() => {
    const { popularPlanIds } = getPopularPlanIds(orderedList);

    if (!isDataTransformed.current) {
      setSelectedPlans(popularPlanIds);
      isDataTransformed.current = true;
    }
  }, [orderedList]);

  useEffect(() => {
    if (data) {
      const uniqueSkus = getUniqueSkus(data.data);
      getProducts({ skus: uniqueSkus.consumable });
    }
  }, [data]);

  const onSelectPlan = useCallback(
    (plan: Baseplan, label: string, sku: SKU) => {
      const { validityCount, validityType } = getMetricsFromLabel(label);
      if (selectedPlans.length > 0)
        logPurchaseScreenEvents('Option Selected', {
          validityCount,
          validityType,
          groupType: selectedPlans[index].sku.groupType,
          product_sku_id: sku.skuId,
          base_pkan_identifier: plan.id,
        });
      setSelectedPlans((prevData) => {
        const newData = [...prevData];
        newData[index] = {
          id: plan.id,
          label,
          sku,
          isDisabled: plan.isDisabled,
          price: plan.price,
        };
        return newData;
      });
    },
    [getMetricsFromLabel, index, logPurchaseScreenEvents, selectedPlans]
  );

  const presentInviteSheet = useCallback(() => {
    logPurchaseScreenEvents('Invite Friends');
    inviteBottomSheetRef.current?.present();
  }, [logPurchaseScreenEvents]);

  const label = useMemo(() => {
    return selectedPlans
      ? selectedPlans[index]
        ? selectedPlans[index].sku.baseplans[0].label === 'Days'
          ? `Days of 2x Memes`
          : selectedPlans[index].sku.baseplans[0].label
        : ''
      : '';
  }, [index, selectedPlans]);

  useEffect(() => {
    if (userData?.pauseStatus) {
      setShowPauseModal(true);
    } else {
      setShowPauseModal(false);
    }
  }, [userData?.pauseStatus]);

  const onPressPurchase = useCallback(() => {
    const { sku, id } = selectedPlans[index];
    purchaseTrackerRef.current = true;
    setIsPlanChanged(true);
    const { validityCount, validityType } = getMetricsFromLabel(
      selectedPlans[index].label
    );

    logPurchaseScreenEvents('Buy Button', {
      groupType: selectedPlans[index].sku.groupType,
      validityCount,
      validityType,
      product_sku_id: sku.skuId,
      base_pkan_identifier: id,
    });
    startLoading();
    const currentPlan = selectedPlans[index];
    if (currentPlan.sku.type === 'SUBSCRIPTION') {
      initiateSubscription(currentPlan.sku.skuId, currentPlan.id);
    } else {
      initiatePurchase(currentPlan.sku.skuId);
    }
  }, [
    getMetricsFromLabel,
    index,
    initiatePurchase,
    initiateSubscription,
    logPurchaseScreenEvents,
    selectedPlans,
    startLoading,
  ]);

  // useEffect(() => {
  //   if (selectedPlans[index])
  //     logPurchaseScreenEvents('Scroll through Options', {
  //       groupType: selectedPlans[index].sku.groupType,
  //     });
  // }, [index, logPurchaseScreenEvents, selectedPlans]);

  const buttonLabel = useMemo(() => {
    if (selectedPlans[index]?.isDisabled) {
      return 'Your plan is currently active';
    }
    const slicedLabel = selectedPlans[index]?.label
      .split(' ')
      .slice(0, -2)
      .join(' ');

    return showPriceWhilePurchase ? selectedPlans[index]?.label : slicedLabel;
  }, [index, selectedPlans, showPriceWhilePurchase]);

  return (
    <ScreenFrame
      colors={[colors.common.white, colors.common.white]}
      screenName="Pricing screen"
    >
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
              presentInviteSheet={presentInviteSheet}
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
                  orderedList.length * ((orderedList.length - 1) * 1.5),
                top: bulletYOffset - 25,
              },
            ]}
          >
            {Array.from({ length: orderedList.length }, (_, k) => k).map(
              (num, i) => (
                <Pagination
                  key={num}
                  backgroundColor={colors.primary.yaleBlue}
                  currentIndex={index}
                  index={i}
                />
              )
            )}
          </View>
        </Show>
      </View>
      <View style={styles.buttonWrapper}>
        <View style={{ gap: 2 }}>
          <Show
            when={
              selectedPlans[index]
                ? selectedPlans[index]?.sku.type === 'SUBSCRIPTION'
                : false
            }
          >
            <StyledText style={styles.metaText} variant="c1-m">
              This is a recurring subscription that you can cancel anytime
            </StyledText>
          </Show>
          <Show
            fallback={
              <View>
                {selectedPlans[index] && Platform.OS === 'android' ? (
                  <Pressable onPress={openTermsOfUseModal}>
                    <StyledText style={styles.termsText} variant="b2-m">
                      Terms of use
                    </StyledText>
                  </Pressable>
                ) : null}
              </View>
            }
            when={
              selectedPlans[index]
                ? selectedPlans[index].sku.groupType === 'READ_RECEIPT'
                : false
            }
          >
            <View>
              {selectedPlans[index] ? (
                <Pressable
                  onPress={() => {
                    logPurchaseScreenEvents('Read Receipts Info');
                    readReceiptsBottomSheetRef.current?.present();
                  }}
                >
                  <StyledText style={styles.readRecieptsText} variant="b2-m">
                    How do Read Receipts work?
                  </StyledText>
                </Pressable>
              ) : null}
            </View>
          </Show>
        </View>

        <BaseButton
          isLoading={loading}
          label={buttonLabel ?? ''}
          icon={
            selectedPlans[index] ? (
              selectedPlans[index].sku.availableOn === 'FREE_PREMIUM' ? (
                <ShareIcon color={colors.common.white} strokeWidth={3} />
              ) : null
            ) : null
          }
          isDisabled={
            loading || selectedPlans[index]
              ? selectedPlans[index].isDisabled
              : false
          }
          onPress={onPressPurchase}
        />
        <Show
          when={
            !isCarouselSwipeable && !hasPremium && selectedPlans[index]
              ? selectedPlans[index].sku.groupType !== 'READ_RECEIPT'
              : false
          }
        >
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

      {/* pending modal */}
      <PaymentPendingModal
        ref={pendingLottieRef}
        isModalVisible={pendingModalVisivle}
        onShow={() => pendingLottieRef.current?.play()}
        onClose={() => {
          logErrorEvents('Pending, okay button', {
            groupType: selectedPlans[index].sku.groupType,
          });
          setIsPlanChanged(false);
          setPendingModalVisivle(false);
          setErrorMessage(undefined);
          setErrorCode(undefined);
        }}
      />

      {/* error modal */}
      <PaymentErrorModal
        ref={errorLottieRef}
        errorMessage={errorMessage as string}
        isModalVisible={errorModalVisivle}
        label="Retry"
        onShow={() => errorLottieRef.current?.play()}
        onClose={() => {
          logErrorEvents('Retry Button', {
            groupType: selectedPlans[index].sku.groupType,
            reason: errorMessage as string,
            errorCode: errorCode ?? '',
          });
          setIsPlanChanged(false);
          setErrorModalVisivle(false);
          setErrorMessage(undefined);
          setErrorCode(undefined);
        }}
      />

      {/* success modal */}
      <Modal
        transparent
        animationType="fade"
        visible={successModalVisivle}
        onShow={() => successLottieRef.current?.play()}
      >
        <PaymentSuccessModal
          ref={successLottieRef}
          onAnimationFinish={onSuccessAnimationFinish}
        />
      </Modal>
      {/* loader modal */}

      <Modal
        transparent
        animationType="fade"
        visible={loading}
        onShow={() => loaderLottieRef.current?.play()}
      >
        <LoaderModal ref={loaderLottieRef} />
      </Modal>
      <Modal transparent animationType="fade" visible={showPauseModal}>
        <PauseInfoModal
          type="purchase"
          onDismiss={() => {
            setShowPauseModal(false);
          }}
          onPressCTAText={() => {
            setShowPauseModal(false);
          }}
        />
      </Modal>
      <InviteConnectionsBottomSheet ref={inviteBottomSheetRef} showRewardCard />

      {selectedPlans[index] ? (
        <Modal transparent visible={termsOfUseVisible}>
          <TermsOfUseModal
            buttonLabel={buttonLabel.split(' ').slice(0, -2).join(' ') ?? ''}
            currentPlan={selectedPlans[index]}
            label={label}
            onClose={closeTermsOfUseModal}
          />
        </Modal>
      ) : null}
      <BottomSheet ref={readReceiptsBottomSheetRef}>
        <ReadReceiptsInfoSheet />
      </BottomSheet>
    </ScreenFrame>
  );
};

export default PricingScreen;
