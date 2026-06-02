import {
  Animated,
  Dimensions,
  LayoutChangeEvent,
  Modal,
  Pressable,
  View,
} from 'react-native';
import { Show, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import {
  lazy,
  memo,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useUserDetailsQuery } from '@hooks';
import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import { ToPoke } from '../PokeSection';
import styles from './styles';
import { useToPokeProfiles } from '@hooks/poke';
import IncognitoModeOffNudgeCard from './IncognitoModeOffNudgeCard';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const IncognitoOffModal = lazy(() =>
  import('@navigation/flows/PostOnboarding/components').then((module) => ({
    default: module.IncognitoOffModal,
  }))
);

const NoSchmoozedYouMatchesLayer = () => {
  const { bottom } = useSafeAreaInsets();
  const [
    animatedBottomSheetWrapperHeight,
    setAnimatedBottomSheetWrapperHeight,
  ] = useState(0);
  const [fallbackViewWrapperHeight, setFallbackViewWrapperHeight] = useState(0);
  const { data: pokeProfilesData, isLoading } = useToPokeProfiles();
  // const { isShortcutMatchAvailable } = useShortcutConfigInfo();
  const pokeProfiles = useMemo(
    () => pokeProfilesData?.suggestions,
    [pokeProfilesData]
  );
  // const emptyCarouselRef = useRef<ICarouselInstance>(null);
  // const { data: userData } = useUserDetailsQuery();
  // const { data: hasPremium = false } = useFetchAvailableItems({
  //   select: (data) => data.hasPremium,
  // });

  // const { data: availableItems } = useFetchAvailableItems({});

  const [pokeProfilesAvailable, setPokeProfilesAvailable] = useState(false);
  const translateY = useRef(
    new Animated.Value(Dimensions.get('window').height)
  ).current;
  const carouselTransaltionY = useRef(new Animated.Value(0)).current;
  /* const isProfileComplete = useMemo(() => {
    return (userData?.profileCompletionPercentage ?? 0) == 100;
  }, [userData?.profileCompletionPercentage]);

  const isProfileVerified = useMemo(() => {
    return userData?.isProfileVerified ?? false;
  }, [userData?.isProfileVerified]);

  const isFemale = useMemo(() => {
    return userData?.gender === 'Female';
  }, [userData?.gender]);

  const [nudgeCards, setNudgeCards] = useState<SyEmptySectionEnum[]>([]);
  const isConditionsChecked = useRef(false);*/

  const { data: incognitoStatus = false } = useUserDetailsQuery({
    select: (data) => data.incognitoStatus,
  });

  // const navigation = useNavigation<SchmoozedYouMatchesScreenNavigationProp>();
  // const isFocused = useIsFocused();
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
      ]).start();
    }
  }, [translateY, carouselTransaltionY, pokeProfilesAvailable]);

  // useEffect(() => {
  //   const cards: SyEmptySectionEnum[] = [];
  //   if (!pokeProfiles?.length) {
  //     if (isFemale) {
  //       if (!isProfileComplete) cards.push('edit profile');
  //       if (!isProfileVerified) cards.push('verify yourself');
  //     } else {
  //       if (
  //         (availableItems?.itemsAllocated.shortcutProfile ?? 0) > 0 &&
  //         (availableItems?.itemsAvailable.shortcutProfile ?? 0) == 0 &&
  //         isShortcutMatchAvailable
  //       )
  //         cards.push('shortcut');
  //       if (!hasPremium) cards.push('upgrade');
  //       if (!isProfileVerified) cards.push('verify yourself');
  //       if (!isProfileComplete) cards.push('edit profile');
  //     }
  //     setNudgeCards(cards.slice(0, 3));
  //     isConditionsChecked.current = true;
  //   }
  // }, [
  //   availableItems?.itemsAllocated.shortcutProfile,
  //   availableItems?.itemsAvailable.shortcutProfile,
  //   hasPremium,
  //   isFemale,
  //   isProfileComplete,
  //   isProfileVerified,
  //   isShortcutMatchAvailable,
  //   pokeProfiles?.length,
  // ]);

  const [incognitoOffModal, setIncognitoOffModal] = useState(false);
  // const cta_shown =
  //   (availableItems?.itemsAvailable?.boostProfile ?? 0) > 0
  //     ? 'Boost now'
  //     : 'Get Boost';

  /*const onPressSearch = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.SchmoozedYouScreen,
      eventName: 'Ai Search Clicked',
      properties: {
        cards_shown: emptyNudgeCards.length,
        exp_variant: coachButtonVariant,
      },
    });
    navigation.navigate('AiSearch', {
      source: 'GLOBAL',
      sourceForEvent: 'Empty Schmoozed You',
    });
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

  /*const matchMakerShownRef = useRef(false);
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
  );*/

  /*const onMatchMakerChatPress = useCallback(() => {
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
  };*/

  // const { isAiProfileLifetime } = useAiProfileFeatureStatus();
  // const coachButtonVariant =
  //   remoteConfig().getString('dating_coach_button_variant') || 'A';
  // const prevEmptyIndexRef = useRef(-1);
  // const [emptyNudgeIndex, setEmptyNudgeIndex] = useState(0);
  // const [emptyNudgeCards, setEmptyNudgeCards] = useState<SyEmptyCard[]>([]);

  // const callEmptyMMApper = useCallback(() => {
  //   if (!matchMakerShownRef.current) {
  //     matchMakerShownRef.current = true;
  //     logMeetScreenEvent('Appeared');
  //   }
  // }, [logMeetScreenEvent]);

  // useEffect(() => {
  //   if (!isAiProfileLifetime) {
  //     if (captureAboutMe || captureIdealMatch) {
  //       setEmptyNudgeCards(['match-maker', 'ai-search']);
  //       callEmptyMMApper();
  //     } else {
  //       setEmptyNudgeCards(['ai-search']);
  //     }
  //   } else if (captureAboutMe || captureIdealMatch) {
  //     setEmptyNudgeCards(['match-maker', 'ai-search']);
  //     callEmptyMMApper();
  //   } else {
  //     setEmptyNudgeCards(['ai-search']);
  //   }
  // }, [
  //   callEmptyMMApper,
  //   captureAboutMe,
  //   captureIdealMatch,
  //   isAiProfileLifetime,
  // ]);

  // useEffect(() => {
  //   if (emptyNudgeCards.length > 0 && isFocused) {
  //     const ind = prevEmptyIndexRef.current < 0 ? 0 : prevEmptyIndexRef.current;
  //     AnalyticsManager.logEvent({
  //       eventType: EventEnum.SchmoozedYouScreen,
  //       eventName: 'Empty state opened',
  //       properties: {
  //         cta_shown:
  //           emptyNudgeCards.length > 1
  //             ? emptyNudgeCards[ind] === 'boost'
  //               ? cta_shown
  //               : emptyNudgeCards[ind] === 'match-maker'
  //               ? 'chat, talk directly'
  //               : emptyNudgeCards[ind] === 'ai-search'
  //               ? 'People Finder'
  //               : 'Try Now'
  //             : cta_shown,
  //         exp_variant: coachButtonVariant,
  //         cards_shown: emptyNudgeCards.length,
  //       },
  //     });
  //   }
  // }, [
  //   coachButtonVariant,
  //   cta_shown,
  //   emptyNudgeCards,
  //   emptyNudgeCards.length,
  //   isFocused,
  // ]);

  /*const onEmptyCardProgressChange = (_, absoluteProgress: number) => {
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
  };*/

  return (
    <>
      {/* <Show
        when={nudgeCards.length > 0 && !pokeProfiles?.length}
        fallback={ */}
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
          <Show when={incognitoStatus}>
            <View style={{ paddingTop: 20, paddingHorizontal: dimensions[2] }}>
              <IncognitoModeOffNudgeCard
                isPokeProfilesPresent
                isSyProfilesPresent={false}
                onPressOff={() => setIncognitoOffModal(true)}
              />
            </View>
          </Show>
          {pokeProfilesAvailable ? (
            <NoProfileYetHeader />
          ) : (
            <View
              style={{
                gap: 12,
                paddingBottom: 12,
                flex: 1,
                paddingHorizontal: 24,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <FastImage
                resizeMode="contain"
                source={require('@assets/images/chat-list-screen/matches.webp')}
                style={styles.fallbackIcon}
              />
              <StyledText
                variant="b1"
                style={{
                  color: colors.typography.blueDisabled_2,
                  textAlign: 'center',
                }}
              >
                {`No likes yet. You’ll see them when someone Schmooze-es you first`}
              </StyledText>
            </View>
          )}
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
      {/* }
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
        </View>
      </Show> */}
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

export default memo(NoSchmoozedYouMatchesLayer);
