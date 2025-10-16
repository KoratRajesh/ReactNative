import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, dimensions } from '@foundation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  GradientText,
  PrimaryButton,
  ScreenFrame,
  Show,
  StyledText,
  LockIcon,
  OutlinedText,
  PlusWithBgIcon,
} from '@components';
import Svg, { Path } from 'react-native-svg';
import FastImage from '@d11/react-native-fast-image';
import { useState, useMemo, useRef, useCallback, useEffect } from 'react';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import styles from './styles';
import {
  View,
  FlatList,
  Image,
  Modal,
  Pressable,
  RefreshControl,
} from 'react-native';
import { getAge, openNotificationSettings } from '@utils';
import { PurchasableGroupTypes } from '@types';
import {
  RocketPackageGuideModal,
  ShortcutProfileQuickAction,
  ShortcutPurchaseSuccess,
} from './components';
import { PaymentInvoiceModal } from '@navigation/flows/PostOnboarding/components';
import {
  useAuth,
  useBoostProfileMutation,
  useFetchAvailableItems,
  useFetchInitData,
  useInitDataMutation,
  usePaginatedShortcutMatchQuery,
  useProfileBoostQuery,
  useShortcutBluredInfo,
  useShortcutConfigInfo,
  useShortcutNotifyMe,
  useUserDetailsQuery,
} from '@hooks';
import { GratificationMeta, MatchProfile } from '@api/v3/matches/types';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import {
  GratificationViewProps,
  IntroProps,
  Props,
  ShortcutScreenNavigationProp,
  UserClickedNotifyMe,
} from './types';
import AnimatedLottieView from 'lottie-react-native';
import { AnalyticsManager, EventEnum, NotificationManager } from '@managers';
import { ProductDetails } from '@api/v1/products/types';
import { PopularTag } from '@navigation/flows/PostOnboarding/components/profile/ProfilePicTile/ProfilePicTile';
import {
  ActivateBoostBlueView,
  ProfileBoostActivatedInfoModal,
  ProfileBoostActivationScreen,
} from '../../../ProfileBoost';
import { BoostProfileInfoCard } from '../../../UserProfile/screens/UserProfileOverview/components';
import { PaymentSuccessInfoModal } from '../../../Monetization/screens/Pricing/components';
import { BlurView } from 'expo-blur';
import remoteConfig from '@react-native-firebase/remote-config';

const height = 20;
// const gradientColors = [
//   'rgba(0, 0, 0, 0.72)',
//   'rgba(0, 0, 0, 0.6)',
//   'rgba(0, 0, 0, 0.3)',
//   'rgba(0, 0, 0, 0)',
//   'rgba(0, 0, 0, 0)',
// ] as const;

const ShortcutScreen = ({ route }: Props) => {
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

  const showListState = useMemo(
    () =>
      isShortcutMinPostsInteracted &&
      showShortcutIntro &&
      (isShortcutMatchAvailable || totalProfiles > 0),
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

  const onPressViewBoostInfo = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.Shortcut,
      eventName: 'Boost Widget Clicked',
    });
    setIsRocketPackageGuideModalVisible(true);
  };

  const { data: availableItems } = useFetchAvailableItems();
  const totalBoostAvailable = useMemo(() => {
    return availableItems?.itemsAvailable.boostProfile ?? 0;
  }, [availableItems?.itemsAvailable.boostProfile]);

  const isExhaustingShortcutProfiles = useMemo(() => {
    return (availableItems?.itemsAllocated?.shortcutProfile ?? 0) > 0;
  }, [availableItems?.itemsAllocated?.shortcutProfile]);

  const { data: profileBoostData } = useProfileBoostQuery({});
  const { mutate: boostProfile } = useBoostProfileMutation({});

  const isProfileBoostActive = profileBoostData
    ? profileBoostData.profileBoostEndTs > Date.now()
    : false;

  const onClickBoostProfile = () => {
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
  };

  //boost payment success
  const [
    isPaymentSuccessInfoModalVisible,
    setIsPaymentSuccessInfoModalVisible,
  ] = useState(false);
  const [groupType, setGroupType] = useState<PurchasableGroupTypes | ''>('');

  useEffect(() => {
    if (route.params?.paymentSuccessGroupType) {
      setGroupType(route.params?.paymentSuccessGroupType);
      setIsPaymentSuccessInfoModalVisible(true);
    }
  }, [route.params?.paymentSuccessGroupType]);

  const onPressActivate = () => {
    profileBoostActivatedSource.current = 'shortcut';
    AnalyticsManager.logEvent({
      eventType: EventEnum.RocketPackage,
      eventName: 'Activate Boost Clicked',
      properties: { source: 'Shortcut Page' },
    });
    boostProfile({});
    setIsBoostActivationModalVisible(true);
  };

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

  const onTapClosePaymentSuccessInfoModal = () => {
    setIsPaymentSuccessInfoModalVisible(false);
    if (groupType === 'CMB__SCP_BSP') {
      setIsRocketPackageGuideModalVisible(true);
    }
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
          <>
            <ShortcutIntroView
              canScheduleReminder={canScheduleReminder}
              isShortcutMinPostsInteracted={isShortcutMinPostsInteracted}
              matchAvailable={isShortcutMatchAvailable}
              shortcutPlanOptions={shortcutPlanOptions}
            />
            {(totalBoostAvailable > 0 && isExhaustingShortcutProfiles) ||
            isProfileBoostActive ? (
              <BoostProfileInfoCard
                title="Activate boost to get started"
                onClickBoost={onClickBoostProfile}
              />
            ) : null}
          </>
        }
      >
        <ShortcutProfilesScreen
          isProfileBoostActive={isProfileBoostActive}
          shortcutPlanOptions={shortcutPlanOptions}
          onPressActivate={onPressActivate}
          onPressViewBoostInfo={onPressViewBoostInfo}
        />
        {isProfileBoostActive ? (
          <BoostProfileInfoCard onClickBoost={onClickBoostProfile} />
        ) : null}
      </Show>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={isPaymentSuccessInfoModalVisible}
      >
        <PaymentSuccessInfoModal
          groupType={groupType}
          onClose={onTapClosePaymentSuccessInfoModal}
        />
      </Modal>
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
                properties: { source: profileBoostActivatedSource.current },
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
}: IntroProps) => {
  const { data: configData } = useFetchInitData({});
  const { mutate: initMutate } = useInitDataMutation();
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };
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
    <View style={[styles.wrapper, wrapperStyle]}>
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
        when={showIntro}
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
}: {
  shortcutPlanOptions: string;
  onPressViewBoostInfo: () => void;
  onPressActivate: () => void;
  isProfileBoostActive: boolean;
}) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };
  const [type, setType] = useState<PurchasableGroupTypes | ''>('');
  const [invoiceTitle, setInvoiceTitle] = useState('');
  const [isInvoiceModalVisible, setIsInvoiceModalVisible] = useState(false);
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

  const renderHeader = () => {
    return (
      <>
        <Show when={totalBoostAvailable > 0}>{renderCustomView()}</Show>
        <View style={styles.listHeader}>
          <FastImage
            source={require('@images/shortcut/shortcut-heading-icon.webp')}
            style={styles.listHeaderIcon}
          />
          <StyledText variant="h4">Your shortcut profiles</StyledText>
        </View>
      </>
    );
  };

  const renderFooter = () =>
    isShortcutAvailable && totalProfiles === filteredData.length ? (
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
      </>
    ) : null;

  const onPressSeeMoreProfiles = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.Shortcut,
      eventName: 'Buy again CTA',
      properties: {
        option: shortcutPlanOptions,
      },
    });
    openPaymentScreen();
  };

  const onPressGetShortcut = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.Shortcut,
      eventName: 'Get Shortcut Clicked',
      properties: {
        option: shortcutPlanOptions,
      },
    });
    openPaymentScreen();
  };

  const openPaymentScreen = () => {
    if (!isShortcutAvailable) return;
    navigation.navigate('Monetization', {
      screen: 'Pricing',
      params: {
        groupType: 'SHORTCUT_PROFILE',
        isSwipeable: false,
        onSuccess: onPaymentSuccess,
        source: 'Shortcut screen',
      },
    });
  };

  const onPaymentSuccess = (
    type: PurchasableGroupTypes | '',
    label: string,
    ifDidBuySomething: boolean
  ) => {
    if (ifDidBuySomething) {
      setType(type);
      setInvoiceTitle(label);
      setIsInvoiceModalVisible(true);
    }
  };

  const onPressProfile = ({
    item,
    showPopularModal,
    quickAction,
  }: {
    item: MatchProfile;
    showPopularModal?: boolean;
    quickAction?: 'schmooze' | 'ai-compliment' | 'supervibe' | 'is-the-one';
  }) => {
    setActiveModalId(null);
    if (quickAction && quickAction !== 'is-the-one') {
      AnalyticsManager.logEvent({
        eventType: EventEnum.Shortcut,
        eventName: 'Quick Action Button',
        properties: { cta: quickAction },
      });
    }
    const isComplimented = item?.matchUserActions?.compliments.length > 0;
    const isSuperLiked = item?.matchUserActions?.isSuperliked;
    const isSchmooze = item.matchDetails.otherUserStatus ?? false;
    const is_popular_profile =
      item.otherUserProfile.popularProfileMeta.isPopularProfile ?? false;
    const tag = showPopularModal
      ? 'popular'
      : quickAction === 'is-the-one'
      ? 'she_is_the_one'
      : null;
    AnalyticsManager.logEvent({
      eventType: EventEnum.Shortcut,
      eventName: tag ? 'Clicked popular profile tag' : 'Clicked profile',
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
        ...(tag && { tag }),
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
  };

  const loadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  const onPressBlurProfiles = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.Shortcut,
      eventName: 'Blurred profile Clicked',
      properties: {
        option: shortcutPlanOptions,
      },
    });
    openPaymentScreen();
  };

  const onPressGratification = () => {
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
  };
  const profiles = useShortcutBluredInfo({ count: blurredData.length });
  const renderImages = ({ item, index }: { item: string; index: number }) => {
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
  };

  const userVarient =
    remoteConfig().getString('shortcut_quick_action_variant') || 'A';
  const showQuickAction = userVarient === 'A';
  const [activeModalId, setActiveModalId] = useState<number | null>(null);

  const renderItem = ({ item }: { item: MatchProfile }) => {
    const nameAge = `${item.otherUserProfile?.firstName ?? ''}, ${
      getAge(new Date(item.otherUserProfile?.dob)) ?? 0
    }`;
    // const distance = item.matchDetails?.distance;
    // const pronouns = item.otherUserProfile?.pronouns;
    // const renderedPronouns = pronouns?.map((item) => (
    //   <PronounChip key={item} pronoun={item} />
    // ));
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
    // const formatted = parseFloat(
    //   (item?.matchDetails?.humorMatchPercentage ?? 0).toString()
    // ).toFixed(1);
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
            <BlurView
              experimentalBlurMethod="dimezisBlurView"
              style={styles.blurViewWrap}
            >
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
            </BlurView>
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
          {/* <View style={styles.imageOverlay}>
            <LinearGradient
              colors={gradientColors}
              locations={[0, 0.11, 0.21, 0.28, 1]}
              style={styles.gradient}
            />
            <View style={styles.profileInfoWrap}>
              <View style={styles.nameMatchInfo}>
                <View
                  style={{ gap: 8, flexDirection: 'row', alignItems: 'center' }}
                >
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
                <StyledText style={styles.matchText}>
                  {`${formatted}% match`}
                </StyledText>
              </View>
              <View style={styles.pronounWrapper}>
                {renderedPronouns}
                <Show when={distance ? distance <= 10 && distance >= 0 : false}>
                  <PronounChip pronoun={`< ${distance} km away`} />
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
          </View> */}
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
  };

  const renderCustomView = () => (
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
  );

  return (
    <ScreenFrame>
      <View style={styles.wrapper}>
        <Show when={totalProfiles > 0}>
          <View style={[styles.header, wrapperStyle]}>
            <View
              style={[
                styles.headingWrapper,
                { alignItems: totalProfiles > 0 ? 'flex-start' : 'center' },
              ]}
            >
              <OutlinedText variant="h2-pro">Shortcut</OutlinedText>
            </View>
            <Show when={totalProfiles > 0}>
              <View style={styles.profileLeftChip}>
                <StyledText
                  style={styles.profileLeftText}
                  variant="c1-m"
                >{`${totalProfiles} profile${
                  totalProfiles > 1 ? 's' : ''
                } left`}</StyledText>
              </View>
            </Show>
          </View>
        </Show>
        <Show
          when={totalProfiles > 0}
          fallback={
            <View>
              <View style={styles.infoHeaderWrap}>
                <LinearGradient
                  colors={['#EDF6FF', '#B5DDF7']}
                  style={styles.topGradientBg}
                />
                <View style={[styles.headerNoBg, wrapperStyle]}>
                  <OutlinedText variant="h1-pro">Shortcut</OutlinedText>
                </View>
                <FastImage
                  resizeMode="contain"
                  source={require('@images/shortcut/purchase-shortcut.webp')}
                  style={styles.headerImage}
                />
                <StyledText style={styles.infoHeaderText}>
                  Your Shortcut is ready, don’t miss this chance to see all
                  profiles
                </StyledText>
                <View style={styles.getShortcut}>
                  <PrimaryButton
                    borderWidth={0}
                    label="Get Shortcut"
                    size="md"
                    onPress={onPressGetShortcut}
                  />
                </View>
              </View>
              <View>
                <FlatList
                  contentContainerStyle={styles.blurListWrap}
                  data={blurredData}
                  keyExtractor={(item, index) => `${item}-${index}`}
                  numColumns={2}
                  renderItem={renderImages}
                  showsVerticalScrollIndicator={false}
                  ItemSeparatorComponent={() => (
                    <View style={styles.listSeparator} />
                  )}
                  ListFooterComponent={() => (
                    <Show when={gratificationMeta.length > 0}>
                      <GratificationView
                        gratificationMeta={gratificationMeta.slice(0, 3)}
                        onPressGratification={onPressGratification}
                      />
                    </Show>
                  )}
                />
                <View style={styles.arcWrap}>
                  <Svg
                    height="100%"
                    preserveAspectRatio="none"
                    viewBox="0 0 1 1"
                    width="100%"
                  >
                    <Path
                      d="M 0,0 H 1 V 1 H 0 Z M 0,1 Q 0.5,0 1,1 Z"
                      fill={'#B6DDF7'}
                      fillRule="evenodd"
                    />
                  </Svg>
                </View>
              </View>
            </View>
          }
        >
          <FlatList
            ItemSeparatorComponent={() => <View style={styles.listSeparator} />}
            ListFooterComponent={renderFooter}
            ListHeaderComponent={renderHeader}
            data={filteredData}
            keyExtractor={(item, index) => `${item}-${index}`}
            renderItem={renderItem}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[
              styles.listWrap,
              isProfileBoostActive && { paddingBottom: dimensions[22] },
            ]}
            refreshControl={
              <RefreshControl
                refreshing={isRefetching}
                onRefresh={refetchProfiles}
              />
            }
            onEndReached={loadMore}
            onEndReachedThreshold={0.6}
          />
        </Show>
      </View>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={isInvoiceModalVisible}
      >
        {type === 'SHORTCUT_PROFILE' ? (
          <ShortcutPurchaseSuccess
            label={invoiceTitle}
            onDismiss={() => setIsInvoiceModalVisible(false)}
          />
        ) : (
          <PaymentInvoiceModal
            title={invoiceTitle}
            type={type}
            onClose={() => setIsInvoiceModalVisible(false)}
          />
        )}
      </Modal>
    </ScreenFrame>
  );
};

// const PronounChip = ({ pronoun }: { pronoun: string }) => {
//   return (
//     <View style={styles.buttonWrapper}>
//       <StyledText style={styles.chipText} variant="c1-m">
//         {pronoun}
//       </StyledText>
//     </View>
//   );
// };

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
