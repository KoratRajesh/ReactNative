import { ProductDetails } from '@api/v1/products/types';
import { GratificationMeta, MatchProfile } from '@api/v3/matches/types';
import {
  GradientText,
  LockIcon,
  OutlinedText,
  PlusWithBgIcon,
  PrimaryButton,
  ScreenFrame,
  SearchIcon,
  Show,
  StyledText,
  Triangle,
  UndoIcon,
} from '@components';
import FastImage from '@d11/react-native-fast-image';
import { colors, dimensions } from '@foundation';
import {
  useAuth,
  useBoostProfileMutation,
  useFetchAvailableItems,
  useFetchInitData,
  useInitDataMutation,
  usePaginatedShortcutMatchQuery,
  usePendingMatchSearchSuggestionsQuery,
  useProfileBoostQuery,
  useShortcutBluredInfo,
  useShortcutConfigInfo,
  useShortcutNotifyMe,
  useUndoProfileQuery,
  useUserDetailsQuery,
} from '@hooks';
import useGlobalAiSearchEvents from '@hooks/useGlobalAiSearchEvents';
import { AnalyticsManager, EventEnum, NotificationManager } from '@managers';
import { NewDivider } from '@navigation/flows/PostOnboarding/components/profile/PendingMatchCard/components/Fields/HumorMatch/components/CompatibleCategories/components/Divider/HeartDivider';
import { PopularTag } from '@navigation/flows/PostOnboarding/components/profile/ProfilePicTile/ProfilePicTile';
import remoteConfig from '@react-native-firebase/remote-config';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { getAge, openNotificationSettings } from '@utils';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import AnimatedLottieView from 'lottie-react-native';
import React, {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useOptionalTabBarVisibility } from '../../providers/TabBarVisibilityProvider';
import {
  Image,
  LayoutChangeEvent,
  Modal,
  Pressable,
  RefreshControl,
  View,
} from 'react-native';
import Animated, {
  runOnJS,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import {
  ActivateBoostBlueView,
  ProfileBoostActivatedInfoModal,
  ProfileBoostActivationScreen,
} from '../../../ProfileBoost';
import { BoostProfileInfoCard } from '../../../UserProfile/screens/UserProfileOverview/components';
import { TooltipUndoTips } from '../SchmoozedYouMatches/components';
import {
  RocketPackageGuideModal,
  ShortcutProfileQuickAction,
} from './components';
import styles from './styles';
import {
  GratificationViewProps,
  IntroProps,
  Props,
  ShortcutScreenNavigationProp,
  UserClickedNotifyMe,
} from './types';
import { Dimensions } from 'react-native';

const height = 20;
const gradientColors = [
  'rgba(5, 5, 5, 0)',
  'rgba(5, 5, 5, 0.20)',
  'rgba(5, 5, 5, 0.60)',
  'rgba(5, 5, 5, 0.90)',
  'rgba(5, 5, 5, 1)',
] as const;

const UndoYourSnoozeModal = lazy(() =>
  import('../../../MatchRec/components').then((module) => ({
    default: module.UndoYourSnoozeModal,
  }))
);

const ShortcutScreen = ({ route }: Props) => {
  const visibilityContext = useOptionalTabBarVisibility();
  useFocusEffect(
    useCallback(() => {
      return () => {
        if (visibilityContext) {
          visibilityContext.translateY.value = withTiming(0, { duration: 300 });
        }
      };
    }, [visibilityContext])
  );
  const { data: configData } = useFetchInitData({});
  const { data: profilesList } = usePaginatedShortcutMatchQuery();
  const { isShortcutMatchAvailable, eligiblePlans } = useShortcutConfigInfo();
  //FIREBASE
  const { lastPage } = useMemo(() => {
    const pages = profilesList?.pages ?? [];
    return { lastPage: pages.length ? pages[pages.length - 1] : undefined };
  }, [profilesList?.pages]);

  const isShortcutMinPostsInteracted = useMemo(() => {
    return lastPage?.isShortcutMinPostsInteracted ?? false;
  }, [lastPage?.isShortcutMinPostsInteracted]);

  const showShortcutIntro = useMemo(() => {
    return configData?.userAppConfig.showShortcutIntro;
  }, [configData?.userAppConfig.showShortcutIntro]);

  const canScheduleReminder = useMemo(() => {
    return !!lastPage?.canScheduleReminder;
  }, [lastPage?.canScheduleReminder]);

  const totalProfiles: number = useMemo(() => {
    const data = profilesList?.pages;
    if (!data) return 0;
    return data[data.length - 1].pendingMatchesTotalCount;
  }, [profilesList]);

  const formatProfiles = (profiles: ProductDetails[]): string => {
    const counts = profiles
      .map((p) => Number(p.labelCount))
      .filter((c) => !isNaN(c) && c > 0);
    if (counts.length === 0) return '';

    const countStrings = counts.map((c) => `${c} profile${c > 1 ? 's' : ''}`);
    if (countStrings.length === 1) return countStrings[0];
    return `${countStrings.slice(0, -1).join(', ')} and ${
      countStrings[countStrings.length - 1]
    }`;
  };
  const shortcutPlanOptions = useMemo(
    () => formatProfiles(eligiblePlans),
    [eligiblePlans]
  );

  const showListState = useMemo<boolean>(
    () =>
      !!(
        isShortcutMinPostsInteracted &&
        showShortcutIntro &&
        (isShortcutMatchAvailable || totalProfiles > 0)
      ),
    [
      isShortcutMinPostsInteracted,
      isShortcutMatchAvailable,
      showShortcutIntro,
      totalProfiles,
    ]
  );
  const [isBoostActivationModalVisible, setIsBoostActivationModalVisible] =
    useState(false);
  const [isBoostProfileInfoModalVisible, setIsBoostProfileInfoModalVisible] =
    useState(false);

  const [
    isRocketPackageGuideModalVisible,
    setIsRocketPackageGuideModalVisible,
  ] = useState(false);

  const onPressViewBoostInfo = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.Shortcut,
      eventName: 'Boost Widget Clicked',
    });
    setIsRocketPackageGuideModalVisible(true);
  }, []);

  const { data: availableItems } = useFetchAvailableItems();
  const totalBoostAvailable = useMemo(() => {
    return availableItems?.itemsAvailable.boostProfile ?? 0;
  }, [availableItems?.itemsAvailable.boostProfile]);

  const total1DayBoost = availableItems?.itemsAvailable?.boostProfile1Day ?? 0;

  const isExhaustingShortcutProfiles = useMemo(() => {
    return (availableItems?.itemsAllocated?.shortcutProfile ?? 0) > 0;
  }, [availableItems?.itemsAllocated?.shortcutProfile]);

  const { data: profileBoostData } = useProfileBoostQuery({});
  const { mutate: boostProfile } = useBoostProfileMutation({});

  const isProfileBoostActive = profileBoostData
    ? profileBoostData.profileBoostEndTs > Date.now()
    : false;

  const onClickBoostProfile = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.Shortcut,
      eventName: 'Boost Nudge Clicked',
      properties: {
        source: 'Shortcut Page',
        state:
          totalProfiles > 0
            ? 'unlocked_profiles'
            : isShortcutMatchAvailable
            ? 'blurred_profiles'
            : 'no_profiles',
      },
    });
    if (isProfileBoostActive) {
      setIsBoostProfileInfoModalVisible(true);
    } else {
      profileBoostActivatedSource.current = 'shortcut';
      setIsBoostActivationModalVisible(true);
      setTimeout(() => {
        boostProfile({});
      }, 700);
    }
  }, [
    isProfileBoostActive,
    isShortcutMatchAvailable,
    totalProfiles,
    boostProfile,
  ]);

  useEffect(() => {
    if (route.params?.paymentSuccessGroupType) {
      if (route.params?.paymentSuccessGroupType === 'CMB__SCP_BSP') {
        setIsRocketPackageGuideModalVisible(true);
      }
    }
  }, [route.params?.paymentSuccessGroupType]);

  const onPressActivate = useCallback(() => {
    profileBoostActivatedSource.current = 'shortcut';
    AnalyticsManager.logEvent({
      eventType: EventEnum.RocketPackage,
      eventName: 'Activate Boost Clicked',
      properties: { source: 'Shortcut Page' },
    });
    boostProfile({});
    setIsBoostActivationModalVisible(true);
  }, [boostProfile]);

  const profileBoostActivatedSource = useRef('');
  const onActivateBoost = () => {
    profileBoostActivatedSource.current = 'rocket_package_guide';
    AnalyticsManager.logEvent({
      eventType: EventEnum.RocketPackage,
      eventName: 'Activate Boost Clicked',
      properties: {
        source: 'Rocket Package Guide Modal',
        isActive: isProfileBoostActive,
      },
    });
    setIsRocketPackageGuideModalVisible(false);
    boostProfile({});
    setIsBoostActivationModalVisible(true);
  };

  const onTapCloseRocketPackageGuide = () => {
    setIsRocketPackageGuideModalVisible(false);
  };

  useEffect(() => {
    if (
      (totalBoostAvailable > 0 && isExhaustingShortcutProfiles) ||
      isProfileBoostActive
    ) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.Shortcut,
        eventName: 'Boost Nudge Appeared',
        properties: {
          isActive: isProfileBoostActive,
          state:
            totalProfiles > 0
              ? 'unlocked_profiles'
              : isShortcutMatchAvailable
              ? 'blurred_profiles'
              : 'no_profiles',
        },
      });
    }
  }, [
    isExhaustingShortcutProfiles,
    isProfileBoostActive,
    isShortcutMatchAvailable,
    totalBoostAvailable,
    totalProfiles,
  ]);

  return (
    <ScreenFrame>
      <Show
        when={showListState}
        fallback={
          <ShortcutIntroView
            canScheduleReminder={canScheduleReminder}
            isShortcutMinPostsInteracted={isShortcutMinPostsInteracted}
            matchAvailable={isShortcutMatchAvailable}
            shortcutPlanOptions={shortcutPlanOptions}
            showBoost={totalBoostAvailable > 0 || isProfileBoostActive}
          />
        }
      >
        <ShortcutProfilesScreen
          isProfileBoostActive={isProfileBoostActive}
          shortcutPlanOptions={shortcutPlanOptions}
          onClickBoostProfile={onClickBoostProfile}
          onPressActivate={onPressActivate}
          onPressViewBoostInfo={onPressViewBoostInfo}
        />
      </Show>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={isRocketPackageGuideModalVisible}
      >
        <RocketPackageGuideModal
          onActivateBoost={onActivateBoost}
          onClose={onTapCloseRocketPackageGuide}
        />
      </Modal>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={isBoostProfileInfoModalVisible}
      >
        <ProfileBoostActivatedInfoModal
          onDismiss={() => setIsBoostProfileInfoModalVisible(false)}
        />
      </Modal>
      <Modal
        transparent
        animationType="fade"
        visible={isBoostActivationModalVisible}
      >
        <ProfileBoostActivationScreen
          onAnimationFinish={() => {
            setIsBoostActivationModalVisible(false);
            setTimeout(() => {
              AnalyticsManager.logEvent({
                eventType: EventEnum.ProfileBoostActivated,
                eventName: 'Appeared',
                properties: {
                  source: profileBoostActivatedSource.current,
                  validityType: 'hour',
                  validityCount: total1DayBoost > 0 ? '24' : '6',
                },
              });
              setIsBoostProfileInfoModalVisible(true);
            }, 700);
          }}
        />
      </Modal>
    </ScreenFrame>
  );
};

const ShortcutIntroView = ({
  matchAvailable,
  canScheduleReminder,
  isShortcutMinPostsInteracted,
  shortcutPlanOptions,
  showBoost,
}: IntroProps) => {
  const { data: configData } = useFetchInitData({});
  const { mutate: initMutate } = useInitDataMutation();
  const translateY = useSharedValue(
    configData?.userAppConfig?.showShortcutIntro ?? false ? 0 : -height
  );
  const [isSecondPlay, setIsSecondPlay] = useState(false);
  const introLottieRef = useRef<AnimatedLottieView>(null);

  const [showSwipeInfo, setShowSwipeInfo] = useState(
    configData?.userAppConfig?.showShortcutIntro ?? false
  );
  const authToken = useAuth((auth) => auth.token);
  const [isNotifyClicked, setIsNotifyClicked] = useState(!canScheduleReminder);
  const { mutateAsync } = useShortcutNotifyMe({});

  useFocusEffect(
    useCallback(() => {
      setIsSecondPlay(false);
      introLottieRef.current?.play();
    }, [])
  );

  const onPressNotifyMe = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    AnalyticsManager.logEvent({
      eventType: EventEnum.Shortcut,
      eventName: 'Notify CTA clicked',
    });
    onPressNotify();
  };

  const handleGrant = async () => {
    await mutateAsync({});
    setIsNotifyClicked(true);
    UserClickedNotifyMe.clicked = true;
  };

  const onPressNotify = async () => {
    try {
      const currentStatus = await NotificationManager.getPermissionStatus();
      if (currentStatus === 'GRANTED') {
        return handleGrant();
      }
      if (authToken && currentStatus === 'NOT_PROMPTED') {
        const status = await NotificationManager.requestPermission();
        await NotificationManager.updatePreferencesOnServer({
          isNotificationEnabled: status === 'GRANTED',
          authToken,
        });
        if (status === 'GRANTED') {
          return handleGrant();
        }
        return;
      }
      openNotificationSettings();
    } catch (error) {
      // Logger.error({ error });
    }
  };

  const onPressGetProfiles = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.Shortcut,
      eventName: 'Intro CTA clicked',
      properties: {
        option: shortcutPlanOptions,
      },
    });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (configData?.userAppConfig?.showShortcutIntro === false) {
      initMutate({ showShortcutIntro: true });
    }
    setShowSwipeInfo(true);
    translateY.value = withTiming(showSwipeInfo ? -height : 0, {
      duration: 400,
    });
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const showIntro =
    matchAvailable ||
    !isShortcutMinPostsInteracted ||
    configData?.userAppConfig?.showShortcutIntro === false;

  return (
    <View style={styles.wrapper}>
      <View style={styles.cardTopWrap}>
        <LinearGradient
          colors={['#EDF6FF', '#B5DDF7']}
          style={styles.topGradientBg}
        />
        <AnimatedLottieView
          ref={introLottieRef}
          autoPlay
          cacheComposition
          loop={false}
          source={require('@lottie/shortcut/shortcut-intro.json')}
          style={styles.shortcutIntroLottie}
          onAnimationFinish={() => {
            if (!isSecondPlay) {
              setIsSecondPlay(true);
              introLottieRef.current?.play(0, 70);
            }
          }}
        />
        <View style={styles.arcWrap}>
          <Svg
            height="100%"
            preserveAspectRatio="none"
            viewBox="0 0 1 1"
            width="100%"
          >
            <Path
              d="M 0,1 Q 0.5,0 1,1"
              fill={colors.background.arcticBlue}
              strokeWidth={0.01}
            />
          </Svg>
        </View>
        <FastImage
          resizeMode="contain"
          source={require('@images/shortcut/shortcut-Icon.webp')}
          style={styles.shortcutCenterLogo}
        />
      </View>
      <Show
        when={!showIntro}
        fallback={
          <View style={styles.infoWrap}>
            <View style={{ gap: 12 }}>
              <StyledText style={styles.infoHeaderText} variant={'h2'}>
                You’re out of Shortcuts
              </StyledText>
              <StyledText style={styles.infoText}>
                Swipe more memes to unlock fresh profiles that match your vibe
              </StyledText>
            </View>
            <View style={styles.notifyMeWrap}>
              <PrimaryButton
                borderWidth={0}
                isDisabled={isNotifyClicked}
                label={isNotifyClicked ? 'Will notify you' : 'Notify me'}
                onPress={onPressNotifyMe}
              />
            </View>
            {showBoost ? (
              <View style={styles.boostProfileInfoCardWrap}>
                <BoostProfileInfoCard
                  isWithoutWrap
                  isShowBlurBg={false}
                  theme="light"
                  title="Activate boost to get started"
                  onClickBoost={() => {}}
                />
              </View>
            ) : null}
          </View>
        }
      >
        <View style={styles.infoWrap}>
          <View style={styles.titleInfo}>
            <StyledText style={styles.introducing} variant={'b1'}>
              Introducing
            </StyledText>
            <GradientText
              gradientColors={['#0E5E91', '#0D3B5C']}
              style={styles.gradientText}
              variant={'h-bold'}
            >
              SHORTCUT
            </GradientText>
          </View>
          <View style={styles.bottomInfo}>
            <StyledText style={styles.infoHeaderText} variant={'h2-r'}>
              Skip the meme swiping. Directly see profile suggestions
            </StyledText>
            <View style={styles.getProfilesWrap}>
              <PrimaryButton
                borderWidth={0}
                isDisabled={showSwipeInfo}
                label="Get profiles now"
                size="md"
                onPress={onPressGetProfiles}
              />
              <Animated.View style={animatedStyle}>
                <Show when={showSwipeInfo}>
                  <StyledText style={styles.swipeMore} variant="b2-i">
                    Swipe some more memes to unlock this feature!
                  </StyledText>
                </Show>
              </Animated.View>
            </View>
          </View>
        </View>
      </Show>
    </View>
  );
};

const ShortcutProfilesScreen = ({
  shortcutPlanOptions,
  onPressViewBoostInfo,
  onPressActivate,
  isProfileBoostActive,
  onClickBoostProfile,
}: {
  shortcutPlanOptions: string;
  onPressViewBoostInfo: () => void;
  onPressActivate: () => void;
  isProfileBoostActive: boolean;
  onClickBoostProfile: () => void;
}) => {
  const { translateY } = useOptionalTabBarVisibility() || {};
  const lastScrollYTabBar = useSharedValue(0);
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };
  const navigation = useNavigation<ShortcutScreenNavigationProp>();

  const { data: availableItems } = useFetchAvailableItems();
  const totalBoostAvailable = useMemo(() => {
    return availableItems?.itemsAvailable.boostProfile ?? 0;
  }, [availableItems?.itemsAvailable.boostProfile]);

  const {
    refetch: refetchProfiles,
    data: profilesList,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isRefetching,
  } = usePaginatedShortcutMatchQuery();

  const { eligiblePlans } = useShortcutConfigInfo();
  const isShortcutAvailable = useMemo(() => {
    return eligiblePlans.length > 0;
  }, [eligiblePlans.length]);

  const { data: suggestionsData } = usePendingMatchSearchSuggestionsQuery();
  const randomSuggestion = useMemo(() => {
    if (suggestionsData?.searchSuggestions?.length) {
      return suggestionsData.searchSuggestions[
        Math.floor(Math.random() * suggestionsData.searchSuggestions.length)
      ];
    }
    return 'Short girl, movie lover';
  }, [suggestionsData]);

  const blurredData: string[] = useMemo(() => {
    if (!profilesList?.pages?.length) return [];
    return profilesList.pages.flatMap((page) => page.blurredPhotos ?? []);
  }, [profilesList]);

  const gratificationMeta: GratificationMeta[] = useMemo(() => {
    const data = profilesList?.pages;
    if (!data?.length) return [];
    return data[data.length - 1]?.gratificationMeta ?? [];
  }, [profilesList?.pages]);

  const filteredData: MatchProfile[] = useMemo(() => {
    if (!profilesList?.pages?.length) return [];
    const seen = new Set<number>();
    return profilesList.pages
      .flatMap((p) => p.pendingMatchList ?? [])
      .filter(
        (m) =>
          !seen.has(m.otherUserProfile.userId) &&
          seen.add(m.otherUserProfile.userId)
      );
  }, [profilesList]);

  const totalProfiles: number = useMemo(() => {
    const data = profilesList?.pages;
    if (!data) return 0;
    return data[data.length - 1].pendingMatchesTotalCount;
  }, [profilesList]);

  const renderBoostActiveView = useCallback(
    () => (
      <View style={{ paddingTop: 8 }}>
        <BoostProfileInfoCard
          isWithoutWrap
          isShowBlurBg={false}
          theme="light"
          onClickBoost={onClickBoostProfile}
        />
      </View>
    ),
    [onClickBoostProfile]
  );

  const renderCustomView = useCallback(
    () => (
      <Pressable style={styles.boostInfoHeader} onPress={onPressViewBoostInfo}>
        <View style={styles.boostInfoHeaderInside}>
          <FastImage
            source={require('@images/common/shortcut.webp')}
            style={styles.shortcutIcon}
          />
          <View style={styles.plusWrapper}>
            <PlusWithBgIcon size={12} />
          </View>
          <FastImage
            source={require('@images/common/boost.webp')}
            style={styles.boostIcon}
          />
        </View>
        <StyledText
          style={styles.boostInfo}
          variant="b2-m"
        >{`You have ${totalBoostAvailable} boost available`}</StyledText>
        <Pressable style={styles.viewBoost} onPress={onPressViewBoostInfo}>
          <StyledText style={styles.viewBoostText} variant="b2-m">
            View
          </StyledText>
        </Pressable>
      </Pressable>
    ),
    [onPressViewBoostInfo, totalBoostAvailable]
  );

  const renderHeader = useCallback(() => {
    return (
      <>
        {isProfileBoostActive
          ? renderBoostActiveView()
          : totalBoostAvailable > 0
          ? renderCustomView()
          : null}
        <View style={styles.listHeader}>
          <FastImage
            source={require('@images/shortcut/shortcut-heading-icon.webp')}
            style={styles.listHeaderIcon}
          />
          <StyledText variant="h4">{`${totalProfiles} shortcut profile${
            totalProfiles > 1 ? 's' : ''
          } left`}</StyledText>
        </View>
      </>
    );
  }, [
    isProfileBoostActive,
    renderBoostActiveView,
    totalBoostAvailable,
    renderCustomView,
    totalProfiles,
  ]);
  const [isSearchWidgetVisible, setIsSearchWidgetVisible] = useState(false);

  const [searchWidgetHeight, setSearchWidgetHeight] = useState<number>(0);
  const searchWidgetRef = useRef<View>(null);

  // Scroll tracking for floating AI search text animation
  const scrollY = useRef(0);
  const [textContainerWidth, setTextContainerWidth] = useState(0);
  const animatedWidth = useSharedValue(0); // Start at 0, will be set after measurement
  const lastAnimationTime = useRef(0); // Track last animation time for debounce

  const shouldShowWidget =
    isShortcutAvailable && totalProfiles === filteredData.length;

  const handleWidgetLayout = useCallback((event: LayoutChangeEvent) => {
    setSearchWidgetHeight(event.nativeEvent.layout.height);
  }, []);

  const handleScroll = useAnimatedScrollHandler({
    onBeginDrag: (event) => {
      lastScrollYTabBar.value = Math.max(0, event.contentOffset.y);
    },
    onScroll: (event) => {
      const { contentOffset, layoutMeasurement, contentSize } = event;
      const currentScrollY = contentOffset.y;
      const scrollDelta = currentScrollY - scrollY.current;

      // TabBar logic
      if (translateY) {
        const diff = currentScrollY - lastScrollYTabBar.value;
        const layoutHeight = layoutMeasurement.height;
        const contentHeight = contentSize.height;

        if (currentScrollY <= 0) {
          translateY.value = withTiming(0, { duration: 200 });
        } else if (
          contentHeight > 0 &&
          currentScrollY + layoutHeight >= contentHeight - 10
        ) {
          translateY.value = withTiming(0, { duration: 200 });
        } else if (diff > 2) {
          translateY.value = withTiming(150, { duration: 300 });
        } else if (diff < -2) {
          translateY.value = withTiming(0, { duration: 200 });
        }
        lastScrollYTabBar.value = currentScrollY;
      }

      // Debounce: Only animate if 1 second has passed since last animation
      const now = Date.now();
      const timeSinceLastAnimation = now - lastAnimationTime.current;

      if (timeSinceLastAnimation >= 1000 && textContainerWidth > 0) {
        // Animate text based on scroll direction
        if (scrollDelta > 10) {
          // Scrolling down - hide text (decrease width to 0)
          animatedWidth.value = withTiming(0, { duration: 300 });
          lastAnimationTime.current = now;
        } else if (scrollDelta < -10) {
          // Scrolling up - show text (increase width to full)
          animatedWidth.value = withTiming(textContainerWidth, {
            duration: 300,
          });
          lastAnimationTime.current = now;
        }
      }

      scrollY.current = currentScrollY;

      // Widget visibility logic
      if (!shouldShowWidget) {
        if (isSearchWidgetVisible) runOnJS(setIsSearchWidgetVisible)(false);
        return;
      }

      const viewHeight = layoutMeasurement.height;
      const contentHeight = contentSize.height;

      const widgetTopY = contentHeight - searchWidgetHeight;
      const viewportBottomY = currentScrollY + viewHeight;

      const isVisible = viewportBottomY > widgetTopY + 10;

      if (isVisible !== isSearchWidgetVisible) {
        runOnJS(setIsSearchWidgetVisible)(isVisible);
      }
    },
  });

  useEffect(() => {
    if (!shouldShowWidget) {
      setIsSearchWidgetVisible(false);
    }
  }, [shouldShowWidget]);

  const openPaymentScreen = useCallback(() => {
    if (!isShortcutAvailable) return;
    navigation.navigate('Monetization', {
      screen: 'Pricing',
      params: {
        groupType: 'SHORTCUT_PROFILE',
        isSwipeable: false,
        source: 'Shortcut screen',
      },
    });
  }, [isShortcutAvailable, navigation]);

  const onPressGetShortcut = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.Shortcut,
      eventName: 'Get Shortcut Clicked',
      properties: {
        option: shortcutPlanOptions,
      },
    });
    openPaymentScreen();
  }, [shortcutPlanOptions, openPaymentScreen]);

  const handleSearchPress = useCallback(() => {
    navigation.navigate('AISchmoozedYouSearch', {
      source: 'GLOBAL',
      sourceForEvent: 'Shortcut - Placeholder',
    });
  }, [navigation]);

  const renderBlurListViewHeader = useCallback(
    () => (
      <>
        <View style={styles.infoHeaderWrap}>
          <LinearGradient
            colors={['#EDF6FF', '#B5DDF7']}
            style={styles.topGradientBg}
          />
          <FastImage
            resizeMode="contain"
            source={require('@images/shortcut/purchase-shortcut.webp')}
            style={styles.headerImage}
          />
          <StyledText style={styles.infoHeaderText}>
            Your Shortcut is ready, don’t miss this chance to see all profiles
          </StyledText>
          <View
            style={{
              alignSelf: 'center',
              marginBottom: dimensions[3],
            }}
          >
            <PrimaryButton
              borderWidth={0}
              label="Get Shortcut"
              size="md"
              onPress={onPressGetShortcut}
            />
          </View>
        </View>
        {totalBoostAvailable > 0 || isProfileBoostActive ? (
          <View style={{ paddingHorizontal: 20, paddingBottom: 20 }}>
            <BoostProfileInfoCard
              isWithoutWrap
              isShowBlurBg={false}
              theme="light"
              onClickBoost={onClickBoostProfile}
            />
          </View>
        ) : null}
      </>
    ),
    [
      onPressGetShortcut,
      totalBoostAvailable,
      isProfileBoostActive,
      onClickBoostProfile,
    ]
  );

  const onPressGratification = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.Shortcut,
      eventName: 'Gratification Nudge',
      properties: {
        which: gratificationMeta.length > 1 ? 'multiple' : 'single',
      },
    });
    navigation.navigate('ChatList', {
      tab: 'Matches',
    });
  }, [gratificationMeta.length, navigation]);

  const renderBlurListViewFooter = useCallback(
    () => (
      <>
        <Show when={gratificationMeta.length > 0}>
          <GratificationView
            gratificationMeta={gratificationMeta.slice(0, 3)}
            onPressGratification={onPressGratification}
          />
        </Show>
        <RenderSearchWidget
          ref={searchWidgetRef}
          onLayout={handleWidgetLayout}
          onPressSearch={handleSearchPress}
        />
      </>
    ),
    [
      gratificationMeta,
      onPressGratification,
      handleWidgetLayout,
      handleSearchPress,
    ]
  );

  const onPressSeeMoreProfiles = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.Shortcut,
      eventName: 'Buy again CTA',
      properties: {
        option: shortcutPlanOptions,
      },
    });
    openPaymentScreen();
  }, [shortcutPlanOptions, openPaymentScreen]);

  const renderFooter = useCallback(
    () =>
      shouldShowWidget ? (
        <>
          <Show when={totalBoostAvailable > 0 && !isProfileBoostActive}>
            <View style={{ paddingTop: 24 }}>
              <ActivateBoostBlueView onPressActivate={onPressActivate} />
            </View>
          </Show>
          <View style={styles.listFooter}>
            <View style={styles.listFooterInside}>
              <FastImage
                resizeMode="contain"
                source={require('@images/shortcut/purchase-shortcut.webp')}
                style={styles.tooltipIcon}
              />
              <StyledText style={styles.footerInfo} variant="b2-m">
                Liking the Shortcut? Top up for more curated profiles.
              </StyledText>
            </View>
            <Pressable onPress={onPressSeeMoreProfiles}>
              <StyledText style={styles.seeMoreProfiles}>
                See more profiles
              </StyledText>
            </Pressable>
          </View>
          <RenderSearchWidget
            ref={searchWidgetRef}
            onLayout={handleWidgetLayout}
            onPressSearch={handleSearchPress}
          />
        </>
      ) : null,
    [
      shouldShowWidget,
      totalBoostAvailable,
      isProfileBoostActive,
      onPressActivate,
      onPressSeeMoreProfiles,
      handleWidgetLayout,
      handleSearchPress,
    ]
  );

  const [activeModalId, setActiveModalId] = useState<number | null>(null);
  const userVarient =
    remoteConfig().getString('shortcut_quick_action_variant') || 'A';
  const showQuickAction = userVarient === 'A';

  const onPressProfile = useCallback(
    ({
      item,
      showPopularModal = false,
      quickAction,
    }: {
      item: MatchProfile;
      showPopularModal?: boolean;
      quickAction?: 'schmooze' | 'ai-compliment' | 'supervibe' | 'is-the-one';
    }) => {
      if (activeModalId) setActiveModalId(null);
      if (quickAction && quickAction !== 'is-the-one') {
        AnalyticsManager.logEvent({
          eventType: EventEnum.Shortcut,
          eventName: 'Quick Action Button',
          properties: {
            cta: quickAction,
            screen_ab_exp_variant: userVarient,
            screen_ab_exp_name: 'shortcut_quick_action_variant',
            screen_ab_platform: 'Firebase',
            has_compliment_balance:
              (availableItems?.itemsAvailable.compliment ?? 0) > 0,
            has_supervibe_balance:
              (availableItems?.itemsAvailable.superlike ?? 0) > 0,
          },
        });
      }
      const isComplimented = item?.matchUserActions?.compliments.length > 0;
      const isSuperLiked = item?.matchUserActions?.isSuperliked;
      const isSchmooze = item.matchDetails.otherUserStatus ?? false;
      const is_popular_profile =
        item.otherUserProfile.popularProfileMeta.isPopularProfile ?? false;
      const isTheOneText = item?.otherUserProfile?.bestMatchText;
      const tag = (() => {
        if (isSuperLiked || isComplimented || isSchmooze) return null;
        if (is_popular_profile) return 'popular';
        if (isTheOneText) return 'she_is_the_one';
        return null;
      })();
      const clickedTag = showPopularModal || quickAction === 'is-the-one';
      AnalyticsManager.logEvent({
        eventType: EventEnum.Shortcut,
        eventName: clickedTag ? 'Clicked tag' : 'Clicked profile',
        properties: {
          screen_ab_exp_variant: userVarient,
          screen_ab_exp_name: 'shortcut_quick_action_variant',
          screen_ab_platform: 'Firebase',
          is_popular_profile,
          type:
            (isSuperLiked && 'Supervibed') ||
            (isComplimented && 'Complimented') ||
            (isSchmooze && 'Schmoozed') ||
            'normal',
          ...(tag && { tag: tag }),
        },
      });
      if (isSchmooze) {
        navigation.navigate('ReactToMatch', {
          from: 'shortcut',
          item: item,
          indexOfMatch: 0,
        });
      } else {
        navigation.navigate('ShortcutMatch', {
          type: 'pending',
          parent: 'meme-swipe',
          userProfile: item,
          showPopularModal,
          quickAction,
        });
      }
    },
    [activeModalId, userVarient, availableItems, navigation]
  );

  const loadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const onPressBlurProfiles = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.Shortcut,
      eventName: 'Blurred profile Clicked',
      properties: {
        option: shortcutPlanOptions,
      },
    });
    openPaymentScreen();
  }, [shortcutPlanOptions, openPaymentScreen]);

  const profiles = useShortcutBluredInfo({ count: blurredData.length });
  const renderImages = useCallback(
    ({ item, index }: { item: string; index: number }) => {
      const marginLeft = index % 2 === 0 ? 20 : 17;
      const userInfo = profiles[index];
      return (
        <Pressable onPress={onPressBlurProfiles}>
          <View style={[styles.blurCardWrapper, { marginLeft }]}>
            <Image
              resizeMode="cover"
              source={{ uri: item }}
              style={styles.blurredImage}
            />
            <View style={styles.lockIconWrap}>
              <LockIcon size={20} />
            </View>
            <View style={styles.blurProfileInfoWrap}>
              <StyledText style={{ color: colors.common.white }} variant="b2-m">
                {`${userInfo.name}, ${userInfo.age}`}
              </StyledText>
              <Show when={userInfo.isVerified}>
                <FastImage
                  source={require('@assets/images/profile-verification-screen/verified-icon.webp')}
                  style={styles.verifiedIcon}
                />
              </Show>
            </View>
          </View>
        </Pressable>
      );
    },
    [profiles, onPressBlurProfiles]
  );

  const renderItem = useCallback(
    ({ item }: { item: MatchProfile }) => {
      const nameAge = `${item.otherUserProfile?.firstName ?? ''}, ${
        getAge(new Date(item.otherUserProfile?.dob)) ?? 0
      }`;
      const photoUrl = item?.otherUserProfile?.userMedia[0]?.photoUrl ?? '';

      const isComplimented = item?.matchUserActions?.compliments.length > 0;
      const isSuperLiked = item?.matchUserActions?.isSuperliked;
      const isSchmooze = item.matchDetails.otherUserStatus ?? false;
      const isVerified = item.otherUserProfile.isProfileVerified ?? false;
      const showTag = isComplimented || isSuperLiked || isSchmooze;
      const tagTitle = isSuperLiked
        ? 'Supervibed you!'
        : isComplimented
        ? 'Complimented you!'
        : 'Schmoozed you!';
      const isPopularProfile =
        item.otherUserProfile.popularProfileMeta.isPopularProfile ?? false;
      const isTheOneText = item?.otherUserProfile?.bestMatchText ?? '';
      const showIsTheOne =
        !isPopularProfile && !showTag && isTheOneText.length > 0;
      const showPopularBadge = isPopularProfile && !showTag;
      const showUserInfo = Boolean(
        item.otherUserProfile?.activityStatus ||
          item.matchProfileHighlights?.length
      );

      return (
        <Pressable
          style={styles.cardWrapper}
          onPress={() => onPressProfile({ item })}
        >
          <View>
            <FastImage
              resizeMode="contain"
              style={styles.profileImage}
              source={{
                uri: photoUrl,
              }}
            />
            <View style={styles.fullScreenOverlay}>
              <View style={styles.actionModal}>
                <Show when={showQuickAction}>
                  <ShortcutProfileQuickAction
                    isModalVisible={
                      activeModalId === item.otherUserProfile.userId
                    }
                    onCloseModal={() => setActiveModalId(null)}
                    onAIComplimentPress={() =>
                      onPressProfile({ item, quickAction: 'ai-compliment' })
                    }
                    onOpenModal={() =>
                      setActiveModalId(item.otherUserProfile.userId)
                    }
                    onSchmoozePress={() =>
                      onPressProfile({ item, quickAction: 'schmooze' })
                    }
                    onSupervibePress={() =>
                      onPressProfile({ item, quickAction: 'supervibe' })
                    }
                  />
                </Show>
              </View>
              <View style={styles.blurViewWrap}>
                <LinearGradient
                  colors={gradientColors}
                  style={[styles.gradientBg, { opacity: 0.7 }]}
                />
                <View style={styles.nameAge}>
                  <StyledText style={styles.nameText} variant="h3">
                    {nameAge}
                  </StyledText>
                  <Show when={isVerified}>
                    <FastImage
                      source={require('@assets/images/profile-verification-screen/verified-icon.webp')}
                      style={{
                        height: 16,
                        aspectRatio: 1,
                      }}
                    />
                  </Show>
                </View>
                <Show when={showUserInfo}>
                  <View
                    style={{
                      flexDirection: 'row',
                      flexWrap: 'wrap',
                      gap: 4,
                    }}
                  >
                    {!!item.otherUserProfile?.activityStatus && (
                      <ActiveTag
                        title={item.otherUserProfile.activityStatus || ''}
                      />
                    )}
                    {(item.matchProfileHighlights || []).map((_item) => {
                      return (
                        <Pressable key={_item.text} style={styles.tagItem}>
                          {!!_item.iconUrl && (
                            <FastImage
                              source={{ uri: _item.iconUrl }}
                              style={{
                                aspectRatio: 1,
                                height: dimensions[3],
                              }}
                            />
                          )}
                          <StyledText style={styles.tagText} variant="b2">
                            {_item.text}
                          </StyledText>
                        </Pressable>
                      );
                    })}
                  </View>
                </Show>
              </View>
            </View>
            <Show when={showTag}>
              <View style={styles.schmoozedYouTag}>
                <LinearGradient
                  style={styles.gradientBg}
                  colors={
                    isComplimented || isSuperLiked
                      ? ['#0C6267', '#05252C']
                      : ['#5FD8A0', '#5FD8A0']
                  }
                />
                <Show
                  when={isSuperLiked}
                  fallback={
                    <Show
                      when={isComplimented}
                      fallback={
                        <AnimatedLottieView
                          autoPlay
                          loop
                          source={require('@assets/lottie/match-recommendation/sy-nudge.json')}
                          speed={0.65}
                          style={styles.matchRecToolTip}
                        />
                      }
                    >
                      <FastImage
                        resizeMode="contain"
                        source={require('@images/common/Thunder3D.webp')}
                        style={{ height: 16, aspectRatio: 1 }}
                      />
                    </Show>
                  }
                >
                  <FastImage
                    resizeMode="contain"
                    source={require('@images/common/YellowStar.webp')}
                    style={{ height: 16, aspectRatio: 1 }}
                  />
                </Show>
                <StyledText
                  variant={isSchmooze ? 'b2-b' : 'b2-m'}
                  style={{
                    color:
                      isComplimented || isSuperLiked
                        ? colors.background.tidalGreen
                        : colors.typography.vampireBlack,
                  }}
                >
                  {tagTitle}
                </StyledText>
              </View>
            </Show>
          </View>
          <Show when={showPopularBadge || showIsTheOne}>
            <PopularTag
              isHideIcon={showIsTheOne}
              size={showIsTheOne ? 'sm' : 'lg'}
              title={showIsTheOne ? isTheOneText : 'Popular'}
              variant={'blue'}
              onPress={() =>
                onPressProfile({
                  item,
                  showPopularModal: showPopularBadge,
                  quickAction: showIsTheOne ? 'is-the-one' : undefined,
                })
              }
            />
          </Show>
        </Pressable>
      );
    },
    [activeModalId, showQuickAction, onPressProfile]
  );

  const onDismissUndoInfo = useCallback(() => {
    setIsUndoInfoModalVisible(false);
  }, []);
  const [isUndoInfoModalVisible, setIsUndoInfoModalVisible] = useState(false);
  const undoInfo = useUndoProfileQuery({});
  const undoProfile = undoInfo?.shortcut;
  const undoVariant = undoInfo?.userVariant;
  const totalUndosLeft = availableItems?.itemsAvailable.undoSnooze ?? 0;

  const onPressUndoSnooze = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.ShortcutScreen,
      eventName: 'Undo Button Clicked',
      properties: {
        undo_balance: totalUndosLeft,
        undo_button_state: undoProfile ? 'enabled' : 'disabled',
        undo_ab_exp_variant: undoVariant,
      },
    });
    if (undoProfile) {
      // if (undoVariant === 'B' && totalUndosLeft < 1) {
      //   navigation.navigate('Monetization', {
      //     screen: 'Pricing',
      //     params: {
      //       groupType: 'UNDO_SNOOZE',
      //       isSwipeable: false,
      //       source: 'Shortcut screen',
      //     },
      //   });
      //   return;
      // }
      const isSchmooze = undoProfile?.matchDetails.otherUserStatus ?? false;
      if (isSchmooze) {
        navigation.navigate('ReactToMatch', {
          from: 'undo_snooze',
          item: undoProfile,
          indexOfMatch: 0,
        });
      } else {
        navigation.navigate('MatchSuggestion', {
          type: 'pending',
          parent: 'meme-swipe',
          undoFrom: 'shortcut',
          undoProfile: undoProfile,
          animation: 'slide_from_left',
        });
      }
    } else {
      setIsUndoInfoModalVisible(true);
    }
  };
  const [showSearchNudge, setShowSearchNudge] = useState(false);
  useEffect(() => {
    const searchKey = primitiveStorage.getString(
      MetaInfoStorageKeys.GlobalSearchKey
    );
    if (!searchKey) {
      setShowSearchNudge(true);
    }
  }, []);

  const ctaAppearedEventSent = useRef(false);
  const { logEvent } = useGlobalAiSearchEvents();
  useEffect(() => {
    if (showSearchNudge && !ctaAppearedEventSent.current) {
      logEvent(EventEnum.ShortcutScreen, 'AI Search CTA Appeared');
      ctaAppearedEventSent.current = true;
    }
  }, [logEvent, showSearchNudge]);
  const widthSetRefTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  return (
    <ScreenFrame>
      <Modal transparent animationType="fade" visible={false}>
        <Pressable
          style={styles.gradientBg}
          onPress={() => {
            setShowSearchNudge(false);
            primitiveStorage.set(MetaInfoStorageKeys.GlobalSearchKey, 'true');
            logEvent(EventEnum.ShortcutScreen, 'AI Search CTA Clicked');
          }}
        >
          <LinearGradient
            end={{ x: 0, y: 1 }}
            locations={[0, 0.5, 0.7519, 1]}
            start={{ x: 0, y: 0 }}
            style={styles.gradientBg}
            colors={[
              'rgba(102, 102, 102, 0)',
              'rgba(0, 0, 0, 0.48)',
              'rgba(0, 0, 0, 0.72)',
              'rgba(0, 0, 0, 0.8)',
            ]}
          >
            <View style={styles.nudgeWrapper}>
              <View style={styles.nudgeTextWrapper}>
                <StyledText variant="b2-m">
                  Search people on Schmooze
                </StyledText>
              </View>
              <View style={styles.triangleWrapper}>
                <Triangle
                  color={colors.background.white}
                  position="down"
                  size={dimensions[1.5]}
                />
              </View>
              <Pressable
                style={styles.nudgeCtaWrapper}
                onPress={() => {
                  primitiveStorage.set(
                    MetaInfoStorageKeys.GlobalSearchKey,
                    'true'
                  );
                  setShowSearchNudge(false);
                  navigation.navigate('AISchmoozedYouSearch', {
                    source: 'GLOBAL',
                    sourceForEvent: 'CTA',
                    query: randomSuggestion,
                  });
                }}
              >
                <View style={styles.nudgeIconWrapper}>
                  <AnimatedLottieView
                    autoPlay
                    cacheComposition
                    loop={false}
                    resizeMode="cover"
                    source={require('@lottie/common/ai-search-icon.json')}
                    style={styles.lottieIcon}
                  />
                  <StyledText
                    ellipsizeMode="tail"
                    numberOfLines={1}
                    variant="h4"
                    style={{
                      color: colors.typography.typoWhite,
                      marginLeft: dimensions[2],
                    }}
                  >
                    {randomSuggestion}
                  </StyledText>
                </View>
              </Pressable>
            </View>
          </LinearGradient>
        </Pressable>
      </Modal>
      <Show when={!isSearchWidgetVisible}>
        <Pressable
          style={styles.floatingAiSearchCta}
          onPress={() => {
            navigation.navigate('AISchmoozedYouSearch', {
              source: 'GLOBAL',
              sourceForEvent: 'CTA',
              query: randomSuggestion,
            });
          }}
        >
          <View
            style={[styles.floatingAiSearchGradient, { overflow: 'hidden' }]}
          >
            <AnimatedLottieView
              autoPlay
              cacheComposition
              loop={false}
              resizeMode="cover"
              source={require('@lottie/common/ai-search-icon.json')}
              style={styles.lottieIcon}
            />
            <Animated.View
              style={useAnimatedStyle(() => ({
                width: textContainerWidth > 0 ? animatedWidth.value : undefined,
                overflow: 'hidden',
              }))}
            >
              <View
                onLayout={(event) => {
                  const { width } = event.nativeEvent.layout;
                  if (width > 0 && textContainerWidth === 0) {
                    if (widthSetRefTimeout.current) {
                      clearTimeout(widthSetRefTimeout.current);
                    }
                    widthSetRefTimeout.current = setTimeout(() => {
                      setTextContainerWidth(width);
                      // Set initial animated width to measured width
                      animatedWidth.value = width;
                    }, 500);
                  }
                }}
              >
                <StyledText
                  ellipsizeMode="tail"
                  numberOfLines={1}
                  variant="h4"
                  style={{
                    color: colors.typography.typoWhite,
                    marginLeft: dimensions[1],
                    maxWidth: Dimensions.get('window').width * 0.75,
                  }}
                >
                  {randomSuggestion}
                </StyledText>
              </View>
            </Animated.View>
          </View>
        </Pressable>
      </Show>
      <View style={styles.wrapper}>
        {/* <Show when={totalProfiles > 0}> */}
        <View style={[styles.header, wrapperStyle]}>
          <View
            style={[
              styles.headingWrapper,
              { alignItems: totalProfiles > 0 ? 'flex-start' : 'center' },
            ]}
          >
            <OutlinedText variant="h2-pro">Shortcut</OutlinedText>
          </View>
          <Pressable
            style={{ position: 'absolute', right: 20, bottom: 14 }}
            onPress={onPressUndoSnooze}
          >
            <UndoIcon
              size={20}
              strokeWidth={1.3}
              color={
                undoProfile
                  ? colors.primary.yaleBlue
                  : colors.typography.blueDisabled
              }
            />
          </Pressable>
        </View>
        {/* </Show> */}
        <Show
          when={totalProfiles > 0}
          fallback={
            <Animated.FlatList
              key="blurred-list"
              ListFooterComponent={renderBlurListViewFooter}
              ListHeaderComponent={renderBlurListViewHeader}
              contentContainerStyle={styles.blurListWrap}
              data={blurredData}
              keyExtractor={(item, index) => `${item}-${index}`}
              numColumns={2}
              renderItem={renderImages}
              scrollEventThrottle={16}
              showsVerticalScrollIndicator={false}
              ItemSeparatorComponent={() => (
                <View style={styles.listSeparator} />
              )}
              onScroll={handleScroll}
            />
          }
        >
          <Animated.FlatList
            key="main-list"
            ItemSeparatorComponent={() => <View style={styles.listSeparator} />}
            ListFooterComponent={renderFooter}
            ListHeaderComponent={renderHeader}
            contentContainerStyle={[styles.listWrap]}
            data={filteredData}
            keyExtractor={(item, index) => `${item}-${index}`}
            renderItem={renderItem}
            scrollEventThrottle={16}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={isRefetching}
                onRefresh={refetchProfiles}
              />
            }
            onEndReached={loadMore}
            onEndReachedThreshold={0.6}
            onScroll={handleScroll}
          />
        </Show>
      </View>
      <TooltipUndoTips
        isAvailable={!!undoProfile}
        wrapperStyle={{ right: 8 }}
      />
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={isUndoInfoModalVisible}
      >
        <Suspense fallback={<View />}>
          <UndoYourSnoozeModal onClose={onDismissUndoInfo} />
        </Suspense>
      </Modal>
    </ScreenFrame>
  );
};

const RenderSearchWidget = React.memo(
  React.forwardRef<
    View,
    { onLayout?: (event: LayoutChangeEvent) => void; onPressSearch: () => void }
  >((props, ref) => {
    const { data: config } = useFetchInitData();
    const placeholders = config?.u1AiSearchPlaceholderSuggestions;
    //get random placeholder
    const placeholder =
      placeholders?.[Math.floor(Math.random() * placeholders.length)];
    const { logEvent } = useGlobalAiSearchEvents();
    const isPlacceHolderAppearedEventSent = useRef<boolean>(false);
    useEffect(() => {
      if (isPlacceHolderAppearedEventSent.current) {
        return;
      }
      logEvent(EventEnum.ShortcutScreen, 'AI Search Placeholder Appeared', {
        placeholder,
      });
    }, [logEvent, placeholder]);
    return (
      <View
        ref={ref}
        style={{ width: '100%', paddingHorizontal: dimensions[5] }}
        onLayout={props.onLayout}
      >
        <View style={styles.dividerWrap}>
          <NewDivider />
        </View>
        <StyledText style={{ textAlign: 'center' }} variant="h3">
          Search people on Schmooze
        </StyledText>
        <LinearGradient
          colors={['#03253A', '#093B5D']}
          end={{ x: 0, y: 0 }}
          start={{ x: 0, y: 1 }}
          style={styles.searchWidgetContainer}
        >
          <Pressable
            style={{ flex: 1, gap: dimensions[4], alignItems: 'center' }}
            onPress={() => {
              logEvent(
                EventEnum.ShortcutScreen,
                'AI Search Placeholder Clicked',
                { placeholder }
              );
              props.onPressSearch();
            }}
          >
            <FastImage
              source={require('@images/schmoozed-you-matches-screen/search-widget-header.webp')}
              style={{ height: 54, aspectRatio: 3 }}
            />
            <StyledText
              variant="b1"
              style={{
                textAlign: 'center',
                color: colors.typography.blueDisabled,
              }}
            >
              Describe looks and vibes you’re into
            </StyledText>
            <View style={styles.searchBar}>
              <SearchIcon color={colors.typography.blueDisabled_2} />
              <StyledText
                numberOfLines={1}
                variant="b2-m"
                style={{
                  marginLeft: dimensions[2],
                  color: colors.typography.blueDisabled_2,
                }}
              >
                {placeholder}
              </StyledText>
            </View>
          </Pressable>
        </LinearGradient>
      </View>
    );
  })
);
const GratificationView = ({
  gratificationMeta,
  onPressGratification,
}: GratificationViewProps) => {
  const { data: userMedia } = useUserDetailsQuery({
    select: (data) => data.userMedia,
    notifyOnChangeProps: ['data'],
  });

  const userPhotos = useMemo(() => {
    return gratificationMeta.map((photo, index) => (
      <FastImage
        key={photo.profilePhoto}
        source={{ uri: photo.profilePhoto }}
        style={[
          styles.avatarCircle,
          { transform: [{ translateX: -index * 12 }] },
        ]}
      />
    ));
  }, [gratificationMeta]);

  return (
    <Pressable style={styles.gratification} onPress={onPressGratification}>
      <Show
        when={gratificationMeta.length > 1}
        fallback={
          <Show when={gratificationMeta.length === 1}>
            <View style={styles.gratificationAvtar}>
              <View style={styles.avatarWrapper}>
                <FastImage
                  source={{ uri: gratificationMeta[0].profilePhoto }}
                  style={[styles.avatar, styles.photo1]}
                />
                <FastImage
                  source={{ uri: userMedia?.[0]?.photoUrl ?? '' }}
                  style={[styles.avatar, styles.photo2]}
                />
              </View>
              <FastImage
                resizeMode="contain"
                source={require('@images/shortcut/purchase-shortcut.webp')}
                style={styles.iconWrap}
              />
            </View>
          </Show>
        }
      >
        <View
          style={[
            styles.avatarRow,
            { marginRight: -(gratificationMeta.length - 1) * 12 },
          ]}
        >
          {userPhotos}
        </View>
      </Show>
      <StyledText style={{ flex: 1 }} variant="b2-m">
        {gratificationMeta.length > 1
          ? `Shortcut made these matches happen✨`
          : `Shortcut made this match happen✨`}
      </StyledText>
    </Pressable>
  );
};

export default ShortcutScreen;

const ActiveTag = ({ title }: { title: string }) => {
  return (
    <Pressable style={styles.tagItem}>
      <View style={styles.activeIndicatorDot} />
      <StyledText style={styles.tagText} variant="b2">
        {title}
      </StyledText>
    </Pressable>
  );
};
