import { useEffect, useMemo, useRef, useState } from 'react';
import { Dimensions, Modal, View } from 'react-native';
import Reanimated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { ScrollView } from 'react-native-gesture-handler';

import { CardContent, Fab } from './components';
import * as Haptics from 'expo-haptics';
import { FloatingButton, ScrollIndicator, Show } from '@components';

import {
  useFetchAvailableItems,
  useFetchInitData,
  useInitDataMutation,
  useScrollPercent,
} from '@hooks';

import styles from './styles';
import { colors } from '@foundation';

import type { Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';
import { LinearGradient } from 'expo-linear-gradient';
import { ActionModal } from './components';

import FastImage from 'react-native-fast-image';
import { useNavigation } from '@react-navigation/native';
import { PaymentInvoiceModal } from '../../monetization';
import { MatchSuggestionScreenNavigationProp } from '@navigation/flows/PostOnboarding/screens/MatchSuggestion/screens/SuggestionScreen/types';

const PendingMatchCard = ({
  data,
  variant,
  onAction,
  openUgcSheet,
  openVerifiedSheet,
  onReportPress,
}: Props) => {
  const [showRive, setShowRive] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isInvoiceModalVisible, setIsInvoiceModalVisible] = useState(false);
  // const [showGuide, setShowGuide] = useState(false);

  const [type, setType] = useState<
    'SUPERLIKE' | 'COMPLIMENT' | 'TWO_X_MEMES' | 'SUBSCRIPTION' | ''
  >('');
  const [invoiceTitle, setInvoiceTitle] = useState('');

  const { navigate } = useNavigation<MatchSuggestionScreenNavigationProp>();

  const commonMixPanelProperties = useMemo(
    () => ({
      otherUserId: data.otherUserProfile.userId,
      screen: variant == 'blue' ? 'Schmoozed you screen' : 'MatchRec Screen',
    }),
    [data.otherUserProfile.userId, variant]
  );

  const onPaymentSuccess = (
    type: 'SUPERLIKE' | 'COMPLIMENT' | 'TWO_X_MEMES' | 'SUBSCRIPTION' | '',
    label: string
  ) => {
    setType(type);
    setInvoiceTitle(label);
  };

  const { mutateAsync } = useInitDataMutation();

  const { data: purchasedItemsDetails } = useFetchAvailableItems();

  const { data: config } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });

  const [showBlockingView, setShowBlockingView] = useState(false);
  const onTouchStart = async () => {
    // TODO: remove this if check
    if (config && !config.ufoLaunched) {
      scrollRef.current?.scrollTo({
        animated: true,
        y: ((Dimensions.get('screen').width - 40) * 4) / 3,
      });
      setShowRive(true);
      setShowBlockingView(true);
      await mutateAsync({ ufoLaunched: true });
    }
  };

  const floatingButtonOpacity = useSharedValue(1);

  const { scrollPercent, updateScrollPercent } = useScrollPercent({
    onUpdate: (percent, event) => {
      const stopOffset = (4 / 3) * (Dimensions.get('screen').width - 40);
      const currentOffset = event.nativeEvent.contentOffset.y;

      if (!config?.ufoLaunched && currentOffset > stopOffset) {
        // Prevent further scrolling past the stop offset
        scrollRef.current?.scrollTo({ y: stopOffset, animated: false });
      }
      const isVisible = percent < 85;
      // if (!isVisible) {
      //   if (config && !config.showSchmoozedYouIntroduction) {
      //     setShowGuide(true);
      //     mutateAsync({ showSchmoozedYouIntroduction: true });
      //   }
      // }
      floatingButtonOpacity.value = withTiming(isVisible ? 1 : 0, {
        duration: 100,
      });
    },
  });

  const schmoozeMatch = (floatingButton: boolean) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (floatingButton) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.MatchRecCard,
        eventName: 'Reaction Floating Action Button',
        properties: {
          otherUserId: data.otherUserProfile.userId,
          button: 'schmooze',
          screen:
            variant == 'blue' ? 'Schmoozed you screen' : 'MatchRec Screen',
        },
      });
    } else {
      AnalyticsManager.logEvent({
        eventType: EventEnum.MatchRecCard,
        eventName: 'Schmooze Button',
        properties: {
          otherUserId: data.otherUserProfile.userId,
          screen:
            variant == 'blue' ? 'Schmoozed you screen' : 'MatchRec Screen',
        },
      });
    }
    setIsModalVisible(false);
    onAction('schmooze');
  };

  const snoozeMatch = async (floatingButton: boolean) => {
    if (floatingButton) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.MatchRecCard,
        eventName: 'Reaction Floating Action Button',
        properties: {
          ...commonMixPanelProperties,
          button: 'snooze',
          screen:
            variant == 'blue' ? 'Schmoozed you screen' : 'MatchRec Screen',
        },
      });
    } else {
      AnalyticsManager.logEvent({
        eventType: EventEnum.MatchRecCard,
        eventName: 'Snooze Button',
        properties: commonMixPanelProperties,
      });
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    setIsModalVisible(false);
    onAction('snooze');
  };

  const superVibeMatch = async (floatingButton: boolean) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (floatingButton) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.MatchRecCard,
        eventName: 'Reaction Floating Action Button',
        properties: {
          ...commonMixPanelProperties,
          button: 'superlike',
        },
      });
    } else {
      AnalyticsManager.logEvent({
        eventType: EventEnum.MatchRecCard,
        eventName: 'Superlike Button',
        properties: commonMixPanelProperties,
      });
    }
    if (
      purchasedItemsDetails &&
      purchasedItemsDetails?.itemsAvailable.superlike > 0
    ) {
      onAction('superlike');
    } else {
      navigate('Monetization', {
        screen: 'Pricing',
        params: {
          groupType: 'SUPERLIKE',
          isSwipeable: false,
          onSuccess: onPaymentSuccess,
        },
      });
    }
  };

  const scrollRef = useRef<ScrollView>(null);

  const gradientColors =
    variant === 'blue'
      ? ['#CDE7F9', '#9FD2F4']
      : [colors.transparent, colors.transparent];

  const floatingButtonStyle = useAnimatedStyle(() => {
    return {
      display: floatingButtonOpacity.value === 0 ? 'none' : 'flex',
      opacity: floatingButtonOpacity.value,
    };
  });

  const onCloseActionModal = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MatchRecCard,
      eventName: 'Close Reaction Options Button',
      properties: commonMixPanelProperties,
    });
    setIsModalVisible(false);
  };

  // const onPressGuideModal = () => {
  //   setShowGuide(false);
  // };

  useEffect(() => {
    if (!!type && !!invoiceTitle) {
      setIsInvoiceModalVisible(true);
    }
  }, [invoiceTitle, type]);

  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MatchRecCard,
      eventName: 'Match Rec Appeared',
      properties: commonMixPanelProperties,
    });
  }, [commonMixPanelProperties]);

  return (
    <>
      <Reanimated.View style={styles.wrapper}>
        <LinearGradient colors={gradientColors}>
          <ScrollView
            ref={scrollRef}
            bounces={false}
            scrollEnabled={!showBlockingView}
            scrollEventThrottle={8}
            showsVerticalScrollIndicator={false}
            onScroll={updateScrollPercent}
            onTouchStart={onTouchStart}
          >
            <CardContent
              data={data}
              openUgcSheet={openUgcSheet}
              openVerifiedSheet={openVerifiedSheet}
              schmoozeMatch={() => schmoozeMatch(false)}
              setShowRive={setShowRive}
              showRive={showRive}
              snoozeMatch={() => snoozeMatch(false)}
              superVibeMatch={() => superVibeMatch(false)}
              variant={variant}
              povAnimationComplete={() => {
                setShowBlockingView(false);
              }}
              onReportPress={onReportPress}
            />
          </ScrollView>
          <View style={styles.scrollIndicatorWrapper}>
            <ScrollIndicator scrollPercentProgress={scrollPercent} />
          </View>
          <Show
            when={variant == 'blue'}
            fallback={
              <Fab
                floatingButtonOpacity={floatingButtonOpacity}
                isModalVisible={isModalVisible}
                onModalPress={() => setIsModalVisible(true)}
              />
            }
          >
            <Reanimated.View
              style={[styles.floatingButton, floatingButtonStyle]}
            >
              <FloatingButton
                icon={
                  <FastImage
                    source={require('@images/common/SchmoozeNew.webp')}
                    style={styles.floatingButtonIcon}
                  />
                }
                onPress={() => schmoozeMatch(true)}
              />
            </Reanimated.View>
          </Show>
          {showBlockingView ? <View style={styles.blockingView} /> : null}
          <ActionModal
            isModalVisible={isModalVisible}
            onClose={onCloseActionModal}
            onSchmoozePress={() => schmoozeMatch(true)}
            onSnoozePress={() => snoozeMatch(true)}
            onSupervibePress={() => superVibeMatch(true)}
          />
          <Modal
            transparent
            animationType="fade"
            visible={isInvoiceModalVisible}
          >
            <PaymentInvoiceModal
              title={invoiceTitle}
              type={type}
              onClose={() => setIsInvoiceModalVisible(false)}
            />
          </Modal>
        </LinearGradient>
      </Reanimated.View>
      {/* <Modal transparent visible={showGuide}>
        <GuideModal
          schmoozeMatch={() => schmoozeMatch(false)}
          snoozeMatch={() => snoozeMatch(false)}
          superVibeMatch={() => superVibeMatch(false)}
          onPress={onPressGuideModal}
          onReportPress={onReportPress}
        />
      </Modal> */}
    </>
  );
};

export default PendingMatchCard;
