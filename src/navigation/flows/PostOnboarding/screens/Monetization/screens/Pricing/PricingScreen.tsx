import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Dimensions, Modal, Platform, Pressable, View } from 'react-native';
import Carousel, { ICarouselInstance } from 'react-native-reanimated-carousel';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AnimatedLottieView from 'lottie-react-native';
import { getProducts } from 'react-native-iap';

import {
  BaseButton,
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
  TermsOfUseModal,
} from './components';
import {
  useFetchAvailableItems,
  useFetchProducts,
  usePurchaseHandler,
  useUserDetailsQuery,
  useFetchReferralCard,
  useFetchInitData,
  useInitDataMutation,
  useSendFacebookEventMutation,
} from '@hooks';
import { Baseplan, SKU } from '@types';
import { getPopularPlanIds, getUniqueSkus } from './utils';
import { AnalyticsManager, EventEnum } from '@managers';
import { PauseInfoModal } from '@navigation/flows/Common';
import { InviteConnectionsBottomSheet } from '@navigation/flows/PostOnboarding/components';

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

  // Flag to check if data is transformed
  const isDataTransformed = useRef(false);

  const { data } = useFetchProducts({});
  const { data: hasPremium } = useFetchAvailableItems({
    select: (data) => data.hasPremium,
  });

  const [index, setIndex] = useState(0);
  const [selectedPlans, setSelectedPlans] = useState<SelectedPlan[]>([]);

  const [successModalVisivle, setSuccessModalVisivle] = useState(false);
  const openSuccessModal = useCallback(() => setSuccessModalVisivle(true), []);
  const closeSuccessModal = useCallback(
    () => setSuccessModalVisivle(false),
    []
  );

  const [isCarouselSwipeable, setIsCarouselSwipeable] = useState(
    route.params.isSwipeable
  );

  const [termsOfUseVisible, setTermsOfUseVisible] = useState(false);
  const openTermsOfUseModal = useCallback(() => setTermsOfUseVisible(true), []);
  const closeTermsOfUseModal = useCallback(
    () => setTermsOfUseVisible(false),
    []
  );

  const [loading, setLoading] = useState(false);
  const startLoading = useCallback(() => setLoading(true), []);
  const stopLoading = useCallback(() => setLoading(false), []);

  const [bulletYOffset, setBulletYOffset] = useState(0);

  const [pendingModalVisivle, setPendingModalVisivle] = useState(false);
  const [errorModalVisivle, setErrorModalVisivle] = useState(false);
  const [isPlanChanged, setIsPlanChanged] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>();
  const [errorCode, setErrorCode] = useState<string>();

  const { data: userAppConfig } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });

  const { mutate: initMutate } = useInitDataMutation();

  const { mutate: facebookMutate } = useSendFacebookEventMutation({});

  const [showPauseModal, setShowPauseModal] = useState(false);

  const { data: userData } = useUserDetailsQuery({
    select: (data) => ({ pauseStatus: data.pauseStatus, gender: data.gender }),
  });

  const { data: referralData } = useFetchReferralCard();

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
  const metaMap = useMemo(() => {
    const list = [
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
    if (!data) return list;
    if (
      (referralData?.progressBarDetails.invitedCount ?? 0) >=
      (referralData?.progressBarDetails.maxCount ?? 0)
    ) {
      return list;
    }
    const freePremiumData = data.freePremiumData;
    let insertIndex = -1;
    let insertData = {} as typeof list[0];

    if (freePremiumData['COMPLIMENT']) {
      insertIndex = 2;
      insertData = {
        title: 'Free Compliments',
        textButton: '★ Premium users get 5 compliments per week',
      };
    } else if (freePremiumData['SUPERLIKE']) {
      insertIndex = 1;
      insertData = {
        title: 'Free Supervibes',
        textButton: '★ Premium users get 5 supervibes per week',
      };
    } else if (freePremiumData['TWO_X_MEMES']) {
      insertIndex = 3;
      insertData = {
        title: 'Free 2x memes',
        textButton: '★ Premium users get 2x memes daily',
      };
    }
    if (insertIndex != -1) {
      list.splice(insertIndex, 0, insertData);
    }
    return list;
  }, [
    data,
    referralData?.progressBarDetails.invitedCount,
    referralData?.progressBarDetails.maxCount,
  ]);

  const logPurchaseScreenEvents = (
    eventName: string,
    properties?: Record<string, string | number>
  ) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.PurchaseOptionsScreen,
      eventName,
      properties: properties ?? undefined,
    });
  };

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
          setIsPlanChanged(false);
          setErrorModalVisivle(false);
          setErrorMessage(undefined);
          setErrorCode(undefined);
        }
      }
    },
    [index, selectedPlans, stopLoading]
  );

  const sendEvents = useCallback(() => {
    if ((userAppConfig?.activityDateSet.length ?? 0) <= 2) {
      if (!userAppConfig?.adEvents['d01_payment_event_sent']) {
        initMutate({
          adEvents: {
            ...userAppConfig?.adEvents,
            d01_payment_event_sent: true,
          },
        });
        facebookMutate({
          eventName: 'd01_paid_user',
        });
        AnalyticsManager.registerAdsEvent('d01_paid_user');
        if (userData?.gender != 'Non-Binary') {
          facebookMutate({
            eventName: `d01_${userData?.gender}_paid_user`,
          });
          AnalyticsManager.registerAdsEvent(
            `d01_${userData?.gender}_paid_user`.toLowerCase()
          );
        }
      }
    }
  }, [
    facebookMutate,
    initMutate,
    userAppConfig?.activityDateSet.length,
    userAppConfig?.adEvents,
    userData?.gender,
  ]);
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
  }, [index, openSuccessModal, selectedPlans, sendEvents, stopLoading]);

  const onSuccessAnimationFinish = () => {
    closeSuccessModal();
    setTimeout(() => {
      navigateToPrevScreen();
    }, 200);
  };

  const { initiatePurchase, initiateSubscription } = usePurchaseHandler(
    selectedPlans[index],
    onSuccess,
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
    if (!data) return [];
    const list = [
      data.data['SUBSCRIPTION'].sort(
        (a, b) => a.baseplans[0].price - b.baseplans[0].price
      ),
      data.data['SUPERLIKE'],
      data.data['COMPLIMENT'],
      data.data['TWO_X_MEMES'],
    ];
    if (
      (referralData?.progressBarDetails.invitedCount ?? 0) >=
      (referralData?.progressBarDetails.maxCount ?? 0)
    ) {
      return list;
    }
    let insertIndex = -1;
    const freePremiumData = data.freePremiumData;
    let insertData = {} as typeof data.data['COMPLIMENT'];
    if (freePremiumData['COMPLIMENT']) {
      insertIndex = 2;
      insertData = freePremiumData['COMPLIMENT'];
    } else if (freePremiumData['SUPERLIKE']) {
      insertIndex = 1;
      insertData = freePremiumData['SUPERLIKE'];
    } else if (freePremiumData['TWO_X_MEMES']) {
      insertIndex = 3;
      insertData = freePremiumData['TWO_X_MEMES'];
    }
    if (insertIndex !== -1) {
      list.splice(insertIndex, 0, insertData);
    }
    return list;
  }, [
    data,
    referralData?.progressBarDetails.invitedCount,
    referralData?.progressBarDetails.maxCount,
  ]);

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
      if (sku.availableOn === 'FREE_PREMIUM') {
        return;
      }
      const { validityCount, validityType } = getMetricsFromLabel(label);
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
        };
        return newData;
      });
    },
    [index, selectedPlans]
  );
  const label = selectedPlans[index]
    ? selectedPlans[index].sku.baseplans[0].label === 'Days'
      ? `Days of 2x Memes`
      : selectedPlans[index].sku.baseplans[0].label
    : '';
  useEffect(() => {
    if (userData?.pauseStatus) {
      setShowPauseModal(true);
    } else {
      setShowPauseModal(false);
    }
  }, [userData?.pauseStatus]);

  const onPressPurchase = useCallback(() => {
    const { sku, id } = selectedPlans[index];
    if (sku.availableOn === 'FREE_PREMIUM') {
      logPurchaseScreenEvents('Invite Friends');
      inviteBottomSheetRef.current?.present();
      return;
    }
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
    index,
    initiatePurchase,
    initiateSubscription,
    selectedPlans,
    startLoading,
  ]);

  const getMetricsFromLabel = (label: string) => {
    const metrics = label.split(' ');
    if (metrics[1] == 'Lifetime') {
      return { validityCount: 10000, validityType: 'Lifetime' };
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

  const buttonLabel = selectedPlans[index]?.isDisabled
    ? 'Your plan is currently active'
    : selectedPlans[index]?.label ?? '';
  return (
    <ScreenFrame
      colors={[colors.white, colors.white]}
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
          fallback={
            selectedPlans[index] && Platform.OS === 'android' ? (
              <Pressable onPress={openTermsOfUseModal}>
                <StyledText style={styles.termsText} variant="b2-m">
                  Terms of use
                </StyledText>
              </Pressable>
            ) : null
          }
          when={
            selectedPlans[index]
              ? selectedPlans[index].sku.type != 'CONSUMABLE'
              : false
          }
        >
          <StyledText style={styles.metaText} variant="b2-m">
            This is a recurring subscription that you can cancel anytime
          </StyledText>
        </Show>
        <BaseButton
          isLoading={loading}
          label={buttonLabel ?? ''}
          variant="white"
          icon={
            selectedPlans[index] ? (
              selectedPlans[index].sku.availableOn === 'FREE_PREMIUM' ? (
                <ShareIcon color={colors.white} strokeWidth={3} />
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
        <Show when={!isCarouselSwipeable && !hasPremium}>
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
      <InviteConnectionsBottomSheet
        ref={inviteBottomSheetRef}
        showRewardCard
        onDismiss={() => {
          console.log('');
        }}
      />

      {selectedPlans[index] ? (
        <Modal transparent visible={termsOfUseVisible}>
          <TermsOfUseModal
            currentPlan={selectedPlans[index]}
            label={label}
            onClose={closeTermsOfUseModal}
          />
        </Modal>
      ) : null}
    </ScreenFrame>
  );
};

export default PricingScreen;
