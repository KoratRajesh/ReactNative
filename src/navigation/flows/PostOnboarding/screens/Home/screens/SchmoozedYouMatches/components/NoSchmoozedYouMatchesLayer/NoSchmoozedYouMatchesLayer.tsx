import { AnalyticsManager, EventEnum } from '@managers';
import {
  Animated,
  Dimensions,
  LayoutChangeEvent,
  Modal,
  Pressable,
  View,
} from 'react-native';
import {
  // EditIcon,
  // PremiumIcon,
  // PrimaryButton,
  Show,
  StyledText,
  // VerifyIcon,
} from '@components';
import {
  // SYCommonEmptyProps,
  // SYEditProfileNudgeProps,
  // SYFallbackStateProps,
  // SYUpgradeNudgeProps,
  // SYVerifyProfileNudgeProps,
  SyEmptyCard,
  SyEmptySectionEnum,
} from './types';
import { colors, dimensions } from '@foundation';
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  useAiProfileFeatureStatus,
  useFetchAvailableItems,
  useFetchInitData,
  // useIsMemeExhausted,
  useOracleCuratedForYouQuery,
  useShortcutConfigInfo,
  useUserDetailsQuery,
} from '@hooks';
import { useIsFocused, useNavigation } from '@react-navigation/native';

import FastImage from '@d11/react-native-fast-image';
import Carousel from 'react-native-reanimated-carousel';
import { ICarouselInstance } from 'react-native-reanimated-carousel';
import { LinearGradient } from 'expo-linear-gradient';
// import SYEmptyBoostCard from '../SYEmptyBoostCard';
import { SchmoozedYouMatchesScreenNavigationProp } from '../../types';
import { ToPoke } from '../PokeSection';
import styles from './styles';
import { useToPokeProfiles } from '@hooks/poke';
import IncognitoModeOffNudgeCard from './IncognitoModeOffNudgeCard';
import remoteConfig from '@react-native-firebase/remote-config';
// import SYEmptyAiProfileCard from '../SYEmptyAiProfileCard';
import TryPersonalMatchMaker from '../TryPersonalMatchMaker';
import { Audio } from 'expo-av';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AiSearchCard from '../AiSearchCard';

const IncognitoOffModal = lazy(() =>
  import('@navigation/flows/PostOnboarding/components').then((module) => ({
    default: module.IncognitoOffModal,
  }))
);

// const disablePressStates = new Set([
//   'UNDER_REVIEW',
//   'UNDER_REVIEW__FACE_NOT_MATCH',
//   'UNDER_REVIEW__POSE_NOT_MATCH',
//   'VERIFIED',
// ]);

const NoSchmoozedYouMatchesLayer = () => {
  const { bottom } = useSafeAreaInsets();
  const [
    animatedBottomSheetWrapperHeight,
    setAnimatedBottomSheetWrapperHeight,
  ] = useState(0);
  const [fallbackViewWrapperHeight, setFallbackViewWrapperHeight] = useState(0);
  const { data: pokeProfilesData, isLoading } = useToPokeProfiles();
  const { isShortcutMatchAvailable } = useShortcutConfigInfo();
  const pokeProfiles = useMemo(
    () => pokeProfilesData?.suggestions,
    [pokeProfilesData]
  );
  // const carouselRef = useRef<ICarouselInstance>(null);
  const emptyCarouselRef = useRef<ICarouselInstance>(null);
  // const [index, setIndex] = useState(0);
  const { data: userData } = useUserDetailsQuery();
  const { data: hasPremium = false } = useFetchAvailableItems({
    select: (data) => data.hasPremium,
  });

  const { data: availableItems } = useFetchAvailableItems({});

  const [pokeProfilesAvailable, setPokeProfilesAvailable] = useState(false);
  const translateY = useRef(
    new Animated.Value(Dimensions.get('window').height)
  ).current;
  const carouselTransaltionY = useRef(new Animated.Value(0)).current;
  const isProfileComplete = useMemo(() => {
    return (userData?.profileCompletionPercentage ?? 0) == 100;
  }, [userData?.profileCompletionPercentage]);

  const isProfileVerified = useMemo(() => {
    return userData?.isProfileVerified ?? false;
  }, [userData?.isProfileVerified]);

  const isFemale = useMemo(() => {
    return userData?.gender === 'Female';
  }, [userData?.gender]);

  const [nudgeCards, setNudgeCards] = useState<SyEmptySectionEnum[]>([]);
  const isConditionsChecked = useRef(false);

  const { data: incognitoStatus = false } = useUserDetailsQuery({
    select: (data) => data.incognitoStatus,
  });

  const navigation = useNavigation<SchmoozedYouMatchesScreenNavigationProp>();
  const isFocused = useIsFocused();
  useEffect(() => {
    if (pokeProfiles?.length && !isLoading) {
      setPokeProfilesAvailable(true);
    }
  }, [pokeProfiles, isLoading]);
  useEffect(() => {
    if (pokeProfilesAvailable) {
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: 0,
          duration: 500,
          useNativeDriver: true,
        }),
        /*Animated.timing(carouselTransaltionY, {
          toValue: (Dimensions.get('window').height / 3.5) * -1,
          duration: 500,
          useNativeDriver: true,
        }),*/
      ]).start();
    }
  }, [translateY, carouselTransaltionY, pokeProfilesAvailable]);
  /*const hidePokeProfiles = useCallback(()=>{
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: Dimensions.get('window').height,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(carouselTransaltionY,{
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      })
    ])
    .start(()=>{
      setPokeProfilesAvailable(false)
    });
  },[carouselTransaltionY, translateY])*/

  useEffect(() => {
    const cards: SyEmptySectionEnum[] = [];
    if (!pokeProfiles?.length) {
      if (isFemale) {
        if (!isProfileComplete) cards.push('edit profile');
        if (!isProfileVerified) cards.push('verify yourself');
      } else {
        if (
          (availableItems?.itemsAllocated.shortcutProfile ?? 0) > 0 &&
          (availableItems?.itemsAvailable.shortcutProfile ?? 0) == 0 &&
          isShortcutMatchAvailable
        )
          cards.push('shortcut');
        if (!hasPremium) cards.push('upgrade');
        if (!isProfileVerified) cards.push('verify yourself');
        if (!isProfileComplete) cards.push('edit profile');
      }
      setNudgeCards(cards.slice(0, 3));
      isConditionsChecked.current = true;
    }
  }, [
    availableItems?.itemsAllocated.shortcutProfile,
    availableItems?.itemsAvailable.shortcutProfile,
    hasPremium,
    isFemale,
    isProfileComplete,
    isProfileVerified,
    isShortcutMatchAvailable,
    pokeProfiles?.length,
  ]);

  // const imageUrl = useMemo(() => {
  //   return userData?.userMedia?.[0]?.photoUrl ?? '';
  // }, [userData?.userMedia]);

  /*const onPressVerify = (from: 'button' | 'graphic') => {
    logActionEvent('Verify yourself', { from });
    const retryVerificationAfterTs = userData?.retryVerificationAfterTs ?? 0;
    const verificationState = userData?.verificationState ?? 'NA';
    const hasVerified = userData?.hasAnySuccessfulProfileVerification;
    const shouldBlockVerification =
      (retryVerificationAfterTs > Date.now() &&
        ['NA', 'REJECTED__POSE_NOT_MATCH'].includes(verificationState)) ||
      hasVerified ||
      ['REJECTED__POSE_NOT_MATCH', 'REJECTED__FACE_NOT_MATCH'].includes(
        verificationState
      );
    if (shouldBlockVerification || disablePressStates.has(verificationState)) {
      navigation.navigate('UserProfile', {
        screen: 'UserProfileEdit',
        params: {
          scrollToSection: 'verify',
        },
      });
    } else {
      navigation.navigate('ProfileVerification', {
        screen: 'VerificationTodos',
      });
    }
  };*/

  const [incognitoOffModal, setIncognitoOffModal] = useState(false);
  // const onPressSwipeMemes = () => {
  //   logActionEvent('Swipe memes');
  //   navigation.navigate('Home', { screen: 'MemeSwipe' });
  // };

  const cta_shown =
    (availableItems?.itemsAvailable?.boostProfile ?? 0) > 0
      ? 'Boost now'
      : 'Get Boost';

  const onPressSearch = () => {
    // logActionEvent('AI for Profile Card', {
    //   cards_shown: emptyNudgeCards.length,
    //   exp_variant: coachButtonVariant,
    // });
    navigation.navigate('AiSearch', {
      source: 'GLOBAL',
      sourceForEvent: 'Empty Schmoozed You',
    });
  };

  // const onPressBoost = () => {
  //   logActionEvent('Boost profile v2 Card', {
  //     cta_shown,
  //     exp_variant: coachButtonVariant,
  //     cards_shown: emptyNudgeCards.length,
  //   });
  //   navigation.navigate('UserProfile', {
  //     screen: 'UserProfileOverview',
  //     params: {
  //       openBoostProfile: true,
  //       source: 'Schmoozed You - Empty State',
  //     },
  //   });
  // };

  /*const logActionEvent = (
    eventName: string,
    properties?: Record<string, unknown>
  ) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.SchmoozedYouScreen,
      eventName: eventName,
      properties: properties,
    });
  };*/

  /*const onPressEditProfile = useCallback(
    (from: 'button' | 'graphic') => {
      logActionEvent('Edit profile', { from });
      navigation.navigate('UserProfile', {
        screen: 'UserProfileEdit',
        params: { incognitoStatus: false, openCompletetionModal: true },
      });
    },
    [navigation]
  );

  const onPressUpgrade = useCallback(
    (from: 'button' | 'graphic') => {
      logActionEvent('Upgrade to premium', { from });
      navigation.navigate('Monetization', {
        screen: 'PremiumTiers',
        params: {
          groupType: 'SUBSCRIPTION_PLUS',
          source: 'Profile Landing Page',
        },
      });
      // navigation.navigate('Monetization', {
      //   screen: 'Pricing',
      //   params: {
      //     groupType: 'ALL',
      //     isSwipeable: true,
      //     source: 'Empty Schmoozed You Tab',
      //   },
      // });
    },
    [navigation]
  );

  const onPressShortcut = () => {
    logActionEvent('Get Shortcut');
    navigation.navigate('Monetization', {
      screen: 'Pricing',
      params: {
        groupType: 'SHORTCUT_PROFILE',
        isSwipeable: true,
        source: 'Empty Schmoozed You Tab',
      },
    });
  };*/

  /*const renderInfoCardItem = ({ item }: { item: SyEmptySectionEnum }) => {
    return item === 'upgrade' ? (
      <UpgradeNudgeView onPressUpgrade={onPressUpgrade} />
    ) : item === 'edit profile' ? (
      <EditProfileNudgeView
        imageUrl={imageUrl}
        isFemale={isFemale}
        onPressEditProfile={onPressEditProfile}
      />
    ) : item === 'verify yourself' ? (
      <VerifyProfileNudgeView
        imageUrl={imageUrl}
        isFemale={isFemale}
        onPressVerify={onPressVerify}
      />
    ) : item === 'shortcut' ? (
      <NoShortcutCard onPressShortcut={onPressShortcut} />
    ) : (
      <View />
    );
  };

  const logEmptyStateEvent = (cta_shown: string) => {
    if (isFocused) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.SchmoozedYouScreen,
        eventName: 'Empty state opened',
        properties: {
          cta_shown,
        },
      });
    }
  };*/

  /*const prevIndexRef = useRef(-1);
  const onProgressChange = (_, absoluteProgress: number) => {
    const rawIndex = carouselRef.current?.getCurrentIndex?.();
    if (rawIndex === undefined || nudgeCards.length === 0) return;
    const currentIndex = rawIndex % nudgeCards.length;
    if (
      absoluteProgress > 0.5 &&
      currentIndex !== undefined &&
      currentIndex !== prevIndexRef.current
    ) {
      prevIndexRef.current = currentIndex;
      setIndex(currentIndex);

      if (currentIndex < nudgeCards.length) {
        const item = nudgeCards[currentIndex];
        if (item === 'edit profile') logEmptyStateEvent('Edit profile');
        if (item === 'upgrade') logEmptyStateEvent('Upgrade to premium');
        if (item === 'verify yourself') logEmptyStateEvent('Verify yourself');
      }
    }
  };*/
  const onLayout = useCallback(
    (event: LayoutChangeEvent) => {
      if (!pokeProfilesAvailable) {
        return;
      }
      const finalHeight = event.nativeEvent.layout.height;
      if (animatedBottomSheetWrapperHeight === finalHeight) {
        return;
      }
      setAnimatedBottomSheetWrapperHeight(finalHeight);
    },
    [animatedBottomSheetWrapperHeight, pokeProfilesAvailable]
  );
  const onLayoutWrapper = useCallback(
    (event: LayoutChangeEvent) => {
      if (!pokeProfilesAvailable) {
        return;
      }
      const finalHeight = event.nativeEvent.layout.height;
      if (fallbackViewWrapperHeight === finalHeight) {
        return;
      }
      setFallbackViewWrapperHeight(finalHeight);
    },
    [fallbackViewWrapperHeight, pokeProfilesAvailable]
  );

  /*const onSuccessAIPlans = useCallback(
    (type: string, label: string, didBuyAnything?: boolean) => {
      if (didBuyAnything) {
        navigation.navigate('UserProfile', {
          screen: 'UserProfileEdit',
          params: { openCompletetionModal: true },
        });
      }
    },
    [navigation]
  );

  const onPressAiProfile = () => {
    logActionEvent('AI for Profile Card', {
      exp_variant: coachButtonVariant,
      cards_shown: emptyNudgeCards.length,
    });
    if (isAiProfileLifetime) {
      navigation.navigate('UserProfile', {
        screen: 'UserProfileEdit',
        params: {
          openCompletetionModal: true,
        },
      });
    } else {
      navigation.navigate('Monetization', {
        screen: 'AIPlansScreen',
        params: {
          groupType: 'AI_PROFILE_ASSISTANT',
          isSwipeable: false,
          source: 'Schmoozed You - Empty State',
          onSuccess: onSuccessAIPlans,
        },
      });
    }
  };*/

  const matchMakerShownRef = useRef(false);
  const { data: config } = useFetchInitData();
  const totalReveals = useMemo(() => {
    return availableItems?.itemsAvailable?.u1AiSearchReveal || 0;
  }, [availableItems]);

  const matchmakerTextVariant = config?.matchmakerTextVariant ?? 'A';
  const { data: curatedForYou } = useOracleCuratedForYouQuery({});
  const captureAboutMe = curatedForYou?.captureAboutMe ?? false;
  const captureIdealMatch = curatedForYou?.captureIdealMatch ?? false;
  const anyAboutMeData = curatedForYou?.anyAboutMeData ?? false;
  const anyIdealMatchData = curatedForYou?.anyIdealMatchData ?? false;
  const reset_count = curatedForYou?.resetCount ?? 0;

  const matchMakerState = useMemo(() => {
    if (anyAboutMeData && captureAboutMe) {
      return 'about_me_started_not_finished';
    }
    if (anyIdealMatchData && captureIdealMatch) {
      return 'ideal_match_started_not_finished';
    }
    if (!anyIdealMatchData && captureIdealMatch) {
      return 'about_me_finished_ideal_match_not_started';
    }
    if (!captureAboutMe && !captureIdealMatch) {
      return 'both_done';
    }
    return 'both_not_started';
  }, [anyAboutMeData, anyIdealMatchData, captureAboutMe, captureIdealMatch]);

  const logMeetScreenEvent = useCallback(
    async (eventName: string, properties?: Record<string, unknown>) => {
      const { status: value } = await Audio.getPermissionsAsync();
      AnalyticsManager.logEvent({
        eventType: EventEnum.MatchMakerWidget,
        eventName,
        properties: {
          source: 'SY - Matchmaker - Empty State',
          flow: 'match_maker',
          is_ai_search_bought: totalReveals > 0,
          ai_search_balance: totalReveals,
          microphone_access_status: value,
          curation_id: curatedForYou?.curationId,
          match_maker_state: matchMakerState,
          interview_type: captureAboutMe
            ? 'Tell me about you'
            : 'Describe Match',
          matchmaker_onboarding_variant:
            matchmakerTextVariant === 'B' ? 'call_and_chat' : 'only_call',
          cta_variant: matchmakerTextVariant,
          reset_count,
          ...(properties ?? {}),
        },
      });
    },
    [
      reset_count,
      totalReveals,
      curatedForYou?.curationId,
      matchMakerState,
      captureAboutMe,
      matchmakerTextVariant,
    ]
  );

  const onMatchMakerChatPress = useCallback(() => {
    logMeetScreenEvent('Clicked', { selected_cta: 'Chat' });
    setTimeout(() => {
      navigation.navigate('MatchMakerProfileChat', {
        type: captureAboutMe ? 'about_me' : 'ideal_match',
        source: 'SY - Matchmaker - Empty State',
        matchMakerSource: 'sy_empty_state',
        onSuccess: () => {
          setTimeout(() => {
            navigation.navigate('Meet', {
              source: 'sy_empty_state',
            });
          }, 300);
        },
      });
    }, 100);
  }, [captureAboutMe, logMeetScreenEvent, navigation]);

  const onMatchMakerCallPress = useCallback(() => {
    logMeetScreenEvent('Clicked', {
      selected_cta: 'Talk directly',
    });
    setTimeout(() => {
      navigation.navigate('ProfileVoiceInput', {
        type: captureAboutMe ? 'about_me' : 'ideal_match',
        source: 'SY - Matchmaker - Empty State',
        matchMakerSource: 'sy_empty_state',
        onSuccess: () => {
          setTimeout(() => {
            navigation.navigate('Meet', {
              source: 'sy_empty_state',
            });
          }, 300);
        },
      });
    }, 100);
  }, [captureAboutMe, logMeetScreenEvent, navigation]);

  const renderEmptyCardItem = ({ item }: { item: SyEmptyCard }) => {
    return item === 'ai-search' ? (
      <AiSearchCard onPressSearch={onPressSearch} />
    ) : item === 'match-maker' ? (
      <TryPersonalMatchMaker
        isShowAboutMe={captureAboutMe}
        isShowIdealMatch={captureIdealMatch}
        matchmakerTextVariant={matchmakerTextVariant}
        onCallPress={onMatchMakerCallPress}
        onChatPress={onMatchMakerChatPress}
      />
    ) : (
      <View />
    );
  };

  const { isAiProfileLifetime } = useAiProfileFeatureStatus();
  const coachButtonVariant =
    remoteConfig().getString('dating_coach_button_variant') || 'A';
  const prevEmptyIndexRef = useRef(-1);
  const [emptyNudgeIndex, setEmptyNudgeIndex] = useState(0);
  const [emptyNudgeCards, setEmptyNudgeCards] = useState<SyEmptyCard[]>([]);

  const callEmptyMMApper = useCallback(() => {
    if (!matchMakerShownRef.current) {
      matchMakerShownRef.current = true;
      logMeetScreenEvent('Appeared');
    }
  }, [logMeetScreenEvent]);

  useEffect(() => {
    if (!isAiProfileLifetime) {
      if (captureAboutMe || captureIdealMatch) {
        setEmptyNudgeCards(['match-maker', 'ai-search']);
        callEmptyMMApper();
      } else {
        setEmptyNudgeCards(['ai-search']);
      }
    } else if (captureAboutMe || captureIdealMatch) {
      setEmptyNudgeCards(['match-maker', 'ai-search']);
      callEmptyMMApper();
    } else {
      setEmptyNudgeCards(['ai-search']);
    }
  }, [
    callEmptyMMApper,
    captureAboutMe,
    captureIdealMatch,
    isAiProfileLifetime,
  ]);

  useEffect(() => {
    if (emptyNudgeCards.length > 0 && isFocused) {
      const ind = prevEmptyIndexRef.current < 0 ? 0 : prevEmptyIndexRef.current;
      AnalyticsManager.logEvent({
        eventType: EventEnum.SchmoozedYouScreen,
        eventName: 'Empty state opened',
        properties: {
          cta_shown:
            emptyNudgeCards.length > 1
              ? emptyNudgeCards[ind] === 'boost'
                ? cta_shown
                : emptyNudgeCards[ind] === 'match-maker'
                ? 'chat, talk directly'
                : emptyNudgeCards[ind] === 'ai-search'
                ? 'People Finder'
                : 'Try Now'
              : cta_shown,
          exp_variant: coachButtonVariant,
          cards_shown: emptyNudgeCards.length,
        },
      });
    }
  }, [
    coachButtonVariant,
    cta_shown,
    emptyNudgeCards,
    emptyNudgeCards.length,
    isFocused,
  ]);

  const onEmptyCardProgressChange = (_, absoluteProgress: number) => {
    const rawIndex = emptyCarouselRef.current?.getCurrentIndex?.();
    if (rawIndex === undefined || emptyNudgeCards.length === 0) return;
    const currentIndex = rawIndex % emptyNudgeCards.length;
    if (
      absoluteProgress > 0.5 &&
      currentIndex !== undefined &&
      currentIndex !== prevEmptyIndexRef.current
    ) {
      prevEmptyIndexRef.current = currentIndex;
      setEmptyNudgeIndex(currentIndex);
    }
  };
  const onEmptyCardSnapToItem = (currentIndex: number) => {
    prevEmptyIndexRef.current = currentIndex;
    setEmptyNudgeIndex(currentIndex);
  };

  return (
    <>
      <Show
        when={nudgeCards.length > 0 && !pokeProfiles?.length}
        fallback={
          <View
            style={{ flex: 1, paddingBottom: dimensions[10] }}
            onLayout={onLayoutWrapper}
          >
            <Animated.View
              style={[
                styles.cardWrapper,
                {
                  width: '100%',
                  paddingHorizontal: dimensions[3],
                },
                {
                  width: '100%',
                  paddingHorizontal: dimensions[3],
                },
              ]}
            >
              <Show fallback={<NoProfileYetHeader />} when={incognitoStatus}>
                <View
                  style={{ paddingTop: 20, paddingHorizontal: dimensions[2] }}
                >
                  <IncognitoModeOffNudgeCard
                    isPokeProfilesPresent
                    isSyProfilesPresent={false}
                    onPressOff={() => setIncognitoOffModal(true)}
                  />
                </View>
              </Show>
            </Animated.View>
            {!!pokeProfilesAvailable && (
              <Animated.View
                style={{
                  position: 'absolute',
                  bottom: 24 + Math.max(bottom, 24) + 8,
                  left: 0,
                  right: 0,
                  transform: [{ translateY }],
                }}
                onLayout={onLayout}
              >
                <Pressable
                  style={{
                    flex: 1,
                    alignItems: 'flex-end',
                    zIndex: -1,
                  }}
                >
                  <Pressable>
                    <ToPoke />
                  </Pressable>
                </Pressable>
              </Animated.View>
            )}
          </View>
        }
      >
        <View
          style={[
            styles.noMatchesWrapper,
            { paddingBottom: 20 + Math.max(bottom, 24) },
          ]}
        >
          <View style={styles.noMatchesHeaderWrapper}>
            <Show fallback={<NoProfileYetHeader />} when={incognitoStatus}>
              <View style={{ paddingTop: 20 }}>
                <IncognitoModeOffNudgeCard
                  isPokeProfilesPresent={false}
                  isSyProfilesPresent={false}
                  onPressOff={() => setIncognitoOffModal(true)}
                />
              </View>
            </Show>
          </View>
          <View style={styles.emptyCardWrapper}>
            <Carousel
              ref={emptyCarouselRef}
              autoPlay={emptyNudgeCards.length > 1}
              autoPlayInterval={5000}
              data={emptyNudgeCards}
              enabled={emptyNudgeCards.length > 1}
              height={326}
              renderItem={renderEmptyCardItem}
              width={Dimensions.get('screen').width}
              onProgressChange={onEmptyCardProgressChange}
              onSnapToItem={onEmptyCardSnapToItem}
            />
            {emptyNudgeCards?.length > 1 && (
              <View style={styles.bulletsWrap}>
                {emptyNudgeCards.map((item, i) => (
                  <View
                    key={item}
                    style={[
                      styles.bullet,
                      {
                        backgroundColor:
                          i === emptyNudgeIndex
                            ? colors.typography.blueDisabled_2
                            : colors.divider.dividerBlueDiv,
                        width: i === emptyNudgeIndex ? 12 : 6,
                      },
                    ]}
                  />
                ))}
              </View>
            )}
          </View>
          {/* <Animated.View style={styles.cardWrapper}>
            <Carousel
              ref={carouselRef}
              autoPlay={nudgeCards.length > 1}
              autoPlayInterval={5000}
              data={nudgeCards}
              enabled={nudgeCards.length > 1}
              height={320}
              renderItem={renderInfoCardItem}
              width={Dimensions.get('screen').width}
              containerStyle={{
                alignContent: 'center',
                justifyContent: 'center',
                alignItems: 'center',
              }}
              onProgressChange={onProgressChange}
            />
            {nudgeCards?.length > 1 && (
              <View style={styles.bulletsWrap}>
                {nudgeCards.map((item, i) => (
                  <View
                    key={item}
                    style={[
                      styles.bullet,
                      {
                        backgroundColor:
                          i === index
                            ? colors.primary.yaleBlue
                            : colors.typography.vampireBlack,
                        opacity: i === index ? 1 : 0.2,
                        width: i === index ? 6 : 4,
                      },
                    ]}
                  />
                ))}
              </View>
            )}
          </Animated.View> */}
        </View>
      </Show>
      {/* <Modal transparent animationType="fade" visible={isInvoiceModalVisible}>
        <PaymentInvoiceModal
          title={invoiceTitle}
          type={type}
          onClose={() => setIsInvoiceModalVisible(false)}
        />
      </Modal> */}
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={incognitoOffModal}
      >
        <Suspense fallback={<View />}>
          <IncognitoOffModal onClose={() => setIncognitoOffModal(false)} />
        </Suspense>
      </Modal>
    </>
  );
};

const NoProfileYetHeader = () => {
  return (
    <View style={styles.topSectionWrap}>
      <LinearGradient
        colors={['#DEEDF7', '#DBEEFC']}
        style={styles.topSectionBg}
      />
      <FastImage
        resizeMode="contain"
        source={require('@assets/images/chat-list-screen/matches.webp')}
        style={styles.matchesIcon}
      />
      <StyledText style={styles.topSectionInfo} variant="b2-m">
        No likes yet. You’ll see them when someone Schmooze-es you first
      </StyledText>
    </View>
  );
};

/*const VerifyProfileNudgeView = ({
  isFemale,
  imageUrl,
  onPressVerify,
}: SYVerifyProfileNudgeProps) => {
  return (
    <CommonEmptyCard
      button={
        <PrimaryButton
          icon={<VerifyIcon />}
          label="Verify yourself"
          size="md"
          onPress={() => onPressVerify('button')}
        />
      }
      header={
        <View style={styles.nudgeMaskWrap}>
          <FastImage
            resizeMode="cover"
            source={{ uri: imageUrl }}
            style={styles.nudgeImageMask}
          />
          <FastImage
            resizeMode="contain"
            source={require('@images/schmoozed-you-matches-screen/verification-empty.webp')}
            style={styles.nudgeImage}
          />
          <Pressable
            style={styles.overlayButton}
            onPress={() => onPressVerify('graphic')}
          />
        </View>
      }
      title={
        isFemale
          ? 'Psst...wanna get quality matches? Try verifying your profile. '
          : 'Having a verified profile helps you build trust and get more likes'
      }
    />
  );
};*/

/*const EditProfileNudgeView = ({
  isFemale,
  imageUrl,
  onPressEditProfile,
}: SYEditProfileNudgeProps) => {
  const { data } = useUserDetailsQuery();
  const hasPhoto =
    (data?.userMedia.filter(
      (media) => media.humanFaceReviewState !== 'PLACEHOLDER'
    ).length ?? 0) > 0;
  return (
    <CommonEmptyCard
      button={
        <PrimaryButton
          icon={<EditIcon color={colors.common.white} size={12} />}
          label="Edit profile"
          size="md"
          onPress={() => onPressEditProfile('button')}
        />
      }
      header={
        <View style={styles.nudgeMaskWrap}>
          <FastImage
            resizeMode="cover"
            source={{ uri: imageUrl }}
            style={styles.nudgeImageMask}
          />
          <FastImage
            resizeMode="contain"
            source={require('@images/schmoozed-you-matches-screen/edit-profile-empty.webp')}
            style={styles.nudgeImage}
          />
          <Pressable
            style={styles.overlayButton}
            onPress={() => onPressEditProfile('graphic')}
          />
        </View>
      }
      title={
        !hasPhoto
          ? 'You’re not visible yet. Finish your profile to start showing up'
          : isFemale
          ? 'Catch the attention of quality matches! Add more than just photos.'
          : 'Complete your profile to boost your match chances'
      }
    />
  );
};*/

/*const UpgradeNudgeView = ({ onPressUpgrade }: SYUpgradeNudgeProps) => {
  return (
    <CommonEmptyCard
      title="Want matches faster? Make sure your profile shows up on top with Premium."
      button={
        <PrimaryButton
          icon={<PremiumIcon />}
          label="Upgrade"
          size="md"
          onPress={() => onPressUpgrade('button')}
        />
      }
      header={
        <View>
          <FastImage
            resizeMode="contain"
            source={require('@images/schmoozed-you-matches-screen/premium-empty.webp')}
            style={styles.nudgeImage}
          />
          <Pressable
            style={styles.overlayButton}
            onPress={() => onPressUpgrade('graphic')}
          />
        </View>
      }
    />
  );
};*/

/*const NoShortcutCard = ({
  onPressShortcut,
}: {
  onPressShortcut: () => void;
}) => {
  return (
    <CommonEmptyCard
      title="Your vibe match could be in the next Shortcut batch"
      button={
        <PrimaryButton
          label="Get Shortcut"
          size="md"
          icon={
            <FastImage
              source={require('@images/common/shortcut-white.webp')}
              style={{
                width: 16,
                height: 16,
              }}
            />
          }
          onPress={onPressShortcut}
        />
      }
      header={
        <View>
          <FastImage
            resizeMode="contain"
            source={require('@images/schmoozed-you-matches-screen/shortcut-empty.webp')}
            style={styles.nudgeImage}
          />
          <Pressable style={styles.overlayButton} onPress={onPressShortcut} />
        </View>
      }
    />
  );
};*/

/*const FallbackEmptyState = ({
  isFemale,
  onPressSwipeMemes,
  isConditionsChecked,
  pokeProfilesAvailable,
}: SYFallbackStateProps) => {
  const isMemeExhausted = useIsMemeExhausted();
  const showSwipeMemes = isFemale && !isMemeExhausted && !pokeProfilesAvailable;

  useEffect(() => {
    if (isConditionsChecked) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.SchmoozedYouScreen,
        eventName: 'Empty state opened',
        properties: {
          cta_shown: showSwipeMemes ? 'Swipe memes' : 'none',
        },
      });
    }
  }, [showSwipeMemes, isConditionsChecked]);

  return (
    <View style={styles.fallbackWrap}>
      <FastImage
        resizeMode="contain"
        source={require('@assets/images/chat-list-screen/matches.webp')}
        style={styles.fallbackIcon}
      />
      <Show
        when={showSwipeMemes}
        fallback={
          <View style={{ gap: 8 }}>
            <StyledText style={styles.fallbackTitle} variant="b1">
              No likes yet
            </StyledText>
            <StyledText style={styles.fallbackInfo} variant="b2-m">
              When someone Schmooze-es your profile, you’ll find them here
            </StyledText>
          </View>
        }
      >
        <View style={{ gap: 16, alignItems: 'center' }}>
          <StyledText style={styles.fallbackMemeSwipeTitle} variant="b1">
            No likes yet
          </StyledText>
          <FastImage
            resizeMode="contain"
            source={require('@images/match-recommendation-screen/heart-divider-blue.webp')}
            style={styles.heartDivider}
          />
          <StyledText style={styles.fallbackMemeSwipeInfo} variant="b1-m">
            Keep swiping memes to get a quality match
          </StyledText>
          <PrimaryButton
            label="Swipe memes"
            size="md"
            onPress={onPressSwipeMemes}
          />
        </View>
      </Show>
    </View>
  );
};*/

/*const CommonEmptyCard = ({ title, header, button }: SYCommonEmptyProps) => {
  return (
    <View style={styles.emptyCardWrap}>
      {header}
      <View style={styles.emptyCardInside}>
        <View
          style={{
            // flex: 1,
            justifyContent: 'center',
          }}
        >
          <StyledText style={styles.emptyCardTitle}>{title}</StyledText>
        </View>
        {button}
      </View>
    </View>
  );
};*/

export default NoSchmoozedYouMatchesLayer;
