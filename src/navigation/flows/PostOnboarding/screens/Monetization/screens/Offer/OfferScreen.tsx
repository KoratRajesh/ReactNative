import { Modal, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, dimensions } from '@foundation';

import { OnClickPlan, Props } from './types';
import styles from './styles';
import {
  CrossIcon,
  ScreenFrame,
  StyledText,
  TopNavIconButton,
} from '@components';
import { useFetchDiscountedProducts } from '@hooks';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  getPurchaseButtonLabel,
  getUniqueSkus,
  sortPlansByPopularity,
} from '../Pricing/utils';
import { Baseplan, SKU } from '@types';
import { OfferCard } from './components';
import AnimatedLottieView from 'lottie-react-native';
import {
  LoaderModal,
  PaymentErrorModal,
  PaymentPendingModal,
  PaymentSuccessModal,
} from '../Pricing/components';
import { PaymentInvoiceModal } from '@navigation/flows/PostOnboarding/components';
import { getProducts } from 'react-native-iap';
import { usePurchaseHandler } from '../../hooks';

const OfferScreen = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const { data } = useFetchDiscountedProducts({});

  const wrapperStyles: ViewStyle = {
    paddingTop: Math.max(top, dimensions[12]),
  };

  const navigateToPrevScreen = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  }, [navigation]);

  const assetMeta = useMemo(() => {
    if (!data)
      return {
        text: '',
        gif: '',
        titleDesc: '',
      };
    if (route.params.groupType === 'COMPLIMENT') {
      return {
        text: data.complimentsCardMeta.footerText,
        gif: data.complimentsCardMeta.itemDescUrl,
        titleDesc: data.complimentsCardMeta.titleDesc,
      };
    } else {
      return {
        text: data.supervibesCardMeta.footerText,
        gif: data.supervibesCardMeta.itemDescUrl,
        titleDesc: data.supervibesCardMeta.titleDesc,
      };
    }
  }, [data, route.params.groupType]);

  // Reference to the success animation
  const successLottieRef = useRef<AnimatedLottieView>(null);

  // Reference to the error animation
  const errorLottieRef = useRef<AnimatedLottieView>(null);

  // Reference to the pending animation
  const pendingLottieRef = useRef<AnimatedLottieView>(null);

  // Reference to the loader animation
  const loaderLottieRef = useRef<AnimatedLottieView>(null);

  const [selectedBasePlan, setSelectedBasePlan] = useState<Baseplan>();
  const [selectedSKU, setSelectedSKU] = useState<SKU>();
  const [selectedDiscount, setSelectedDiscount] = useState(15);
  const [buttonLabel, setButtonLabel] = useState('');
  const [loading, setLoading] = useState(false);
  const [isInvoiceModalVisible, setIsInvoiceModalVisible] = useState(false);
  const startLoading = useCallback(() => setLoading(true), []);
  const stopLoading = useCallback(() => setLoading(false), []);
  const [pendingModalVisivle, setPendingModalVisivle] = useState(false);
  const [errorModalVisivle, setErrorModalVisivle] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>();
  const [successModalVisivle, setSuccessModalVisivle] = useState(false);
  const openSuccessModal = useCallback(() => setSuccessModalVisivle(true), []);
  const closeSuccessModal = useCallback(
    () => setSuccessModalVisivle(false),
    []
  );

  const onError = useCallback(
    (error: string, pending: boolean, errorCode: string) => {
      if (error) {
        stopLoading();
        if (pending) {
          setPendingModalVisivle(true);
          return;
        }
        setErrorMessage(error);
        if (errorCode !== 'E_USER_CANCELLED') {
          setErrorModalVisivle(true);
        } else {
          setErrorModalVisivle(false);
          setErrorMessage(undefined);
        }
      }
    },
    [stopLoading]
  );

  const onSuccess = useCallback(() => {
    stopLoading();
    openSuccessModal();
  }, [openSuccessModal, stopLoading]);

  const onSuccessAnimationFinish = () => {
    closeSuccessModal();
    setTimeout(() => {
      setIsInvoiceModalVisible(true);
    }, 200);
  };

  const onInvoiceModalDismiss = () => {
    setTimeout(() => {
      navigateToPrevScreen();
    }, 200);
  };

  useEffect(() => {
    if (data) {
      const uniqueSkus = getUniqueSkus(data.data);
      getProducts({ skus: uniqueSkus.consumable });
    }
  }, [data]);

  const { initiatePurchase } = usePurchaseHandler(
    {
      id: selectedBasePlan?.id ?? '',
      sku: selectedSKU as SKU,
    },
    onSuccess,
    onError
  );

  const baseplans: Baseplan[] = useMemo(() => {
    if (!data) return [];
    const skus = sortPlansByPopularity(data.data[route.params.groupType]);
    const baseplans: Baseplan[] = [];
    skus.forEach((sku) => {
      sku.baseplans.forEach((baseplan) => {
        baseplans.push(baseplan);
        // The below logic should ideally be in a useEffect but since we know this is only called once, it's fine here
        if (baseplan.isPopular) {
          setSelectedBasePlan(baseplan);
          setSelectedSKU(sku);
          setSelectedDiscount(baseplan.discountPercentage ?? 0);
          const { label } = getPurchaseButtonLabel(
            baseplan,
            true,
            route.params.groupType
          );
          setButtonLabel(label);
        }
      });
    });
    return baseplans;
  }, [data, route.params.groupType]);

  const onClickPlan: OnClickPlan = useCallback((plan, label) => {
    setSelectedBasePlan(plan);
    setButtonLabel(label);
    setSelectedDiscount(plan.discountPercentage ?? 0);
  }, []);

  const onPressPurchase = useCallback(() => {
    startLoading();
    initiatePurchase(selectedBasePlan?.skuId ?? '');
  }, [initiatePurchase, selectedBasePlan?.skuId, startLoading]);

  return (
    <ScreenFrame colors={['#E1F5A2', '#8DCFA3']}>
      <View style={[styles.wrapper, wrapperStyles]}>
        <View style={styles.header}>
          <TopNavIconButton
            icon={<CrossIcon color={colors.steelBlue} size={dimensions[4]} />}
            onPress={navigateToPrevScreen}
          />
        </View>
        <View style={styles.innerWrapper}>
          <View style={styles.offerChip}>
            <StyledText style={{ color: colors.white }}>
              {selectedDiscount}% OFF
            </StyledText>
          </View>
          <OfferCard
            baseplans={baseplans}
            buttonLabel={buttonLabel}
            gifUri={assetMeta.gif}
            groupType={route.params.groupType}
            selectedPlan={selectedBasePlan}
            title={assetMeta.titleDesc}
            onClickPlan={onClickPlan}
            onClickPurchase={onPressPurchase}
          />
        </View>
        <View style={styles.metaText}>
          <StyledText variant="b2-m">*{assetMeta.text}</StyledText>
        </View>
      </View>

      {/* pending modal */}
      <PaymentPendingModal
        ref={pendingLottieRef}
        isModalVisible={pendingModalVisivle}
        onShow={() => pendingLottieRef.current?.play()}
        onClose={() => {
          setPendingModalVisivle(false);
          setErrorMessage(undefined);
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
          setErrorModalVisivle(false);
          setErrorMessage(undefined);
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
      <Modal transparent animationType="fade" visible={isInvoiceModalVisible}>
        <PaymentInvoiceModal
          title={`You bought ${buttonLabel.slice(4)}`}
          type={route.params.groupType}
          onClose={() => {
            setIsInvoiceModalVisible(false);
            onInvoiceModalDismiss();
          }}
        />
      </Modal>
    </ScreenFrame>
  );
};

export default OfferScreen;
