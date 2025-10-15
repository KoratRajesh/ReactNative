import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AppState,
  AppStateStatus,
  Keyboard,
  Modal,
  Platform,
  View,
} from 'react-native';
import { StackActions } from '@react-navigation/native';
import { ScrollView } from 'react-native-gesture-handler';
import * as Haptics from 'expo-haptics';
import { colors, gradients } from '@foundation';
import { BottomSheet, BottomSheetRef, ScreenFrame } from '@components';
import {
  ComplimentItemData,
  LocalComplimentData,
  useFetchAvailableItems,
  useUserDetailsQuery,
  useSendPoke,
} from '@hooks';
import { KeyboardAdjustableFrame } from '@navigation/flows/PostOnboarding/screens/ChatMessages/components';
import ComplimentHeader from '../../components/profile/PendingMatchCard/components/ComplimentHeader';
import { PurchasableGroupTypes } from '@types';
import { SectionType } from '@api/v1';
import { SchmoozedYouSheet } from '../MatchRec/components';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { Props } from './types';
import {
  ComplimentSection,
  RenderedCompliment,
} from '../Compliment/components';
import { PaymentSuccessInfoModal } from '../Monetization/screens/Pricing/components';
import { ToPokeProfilesQueryData } from '@hooks/poke/useToPokeProfiles';

const PokeComplimentScreen = ({ navigation, route }: Props) => {
  const scrollRef = useRef<ScrollView>(null);
  const {
    index,
    section: selectedSection,
    memes,
    // startTime,
    userProfile,
  } = route.params;
  const { data: availableItems } = useFetchAvailableItems();
  const totalPoke = availableItems?.itemsAvailable?.poke ?? 0;
  const successSheetRef = useRef<BottomSheetRef>(null);
  const [isInvoiceModalVisible, setIsInvoiceModalVisible] = useState(false);
  const queryClient = useQueryClient();

  useEffect(() => {
    const unsubscribe = navigation.addListener('beforeRemove', (e) => {
      if (e.data.action.type === 'GO_BACK') {
        route.params?.onClose?.();
      }
    });
    return unsubscribe;
  }, [navigation, route.params]);

  const appState = useRef(AppState.currentState);
  const backgroundStartTime = useRef<number | null>(null);
  const [totalBackgroundTime, setTotalBackgroundTime] = useState(0);
  useEffect(() => {
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      if (
        appState.current.match(/active|inactive/) &&
        nextAppState === 'background'
      ) {
        backgroundStartTime.current = Date.now();
      }
      if (
        appState.current === 'background' &&
        nextAppState.match(/active|inactive/)
      ) {
        if (backgroundStartTime.current) {
          const timeSpent = Date.now() - backgroundStartTime.current;
          setTotalBackgroundTime((prev) => prev + timeSpent);
          backgroundStartTime.current = null;
        }
      }
      appState.current = nextAppState;
    };
    const subscription = AppState.addEventListener(
      'change',
      handleAppStateChange
    );
    return () => {
      subscription.remove();
    };
  }, [totalBackgroundTime]);

  const { data: userDetails } = useUserDetailsQuery({});
  const [type, setType] = useState<PurchasableGroupTypes | ''>('');
  const localMatch = useMemo(() => {
    return userProfile ?? null;
  }, [userProfile]);

  const povList = useMemo(() => {
    const povArray = localMatch?.matchCompatibility?.pov ?? [];
    return povArray.filter((item) => item.cardType === 'schmooze_predicts');
  }, [localMatch?.matchCompatibility?.pov]);

  const setInitialData = useCallback(() => {
    const sectionsMap = new Map<SectionType, ComplimentItemData>();
    const localData = queryClient.getQueryData<LocalComplimentData>(
      QueryKeyGenerator.LocalComplimentData()
    );
    if (!localMatch || !localData) return sectionsMap;
    const getCompliment = (section: SectionType) => {
      const complimentDraft =
        localData.complimentableSections.get(section)?.complimentDraft ?? '';
      return complimentDraft;
    };
    const selectedSection = route.params.section;
    if (localMatch.otherUserProfile.userMedia.length > 0) {
      sectionsMap.set('PHOTO_DUMP', {
        complimentDraft: getCompliment('PHOTO_DUMP'),
        id: 'PHOTO_DUMP',
        isSelected: selectedSection === 'PHOTO_DUMP',
        title: 'Photos',
      });
    }

    if (povList.length > 0) {
      sectionsMap.set('POV_MEMES', {
        complimentDraft: getCompliment('POV_MEMES'),
        id: 'POV_MEMES',
        isSelected: selectedSection === 'POV_MEMES',
        title: 'Compatible memes',
      });
    }

    if (localMatch.otherUserProfile.bioPromptResponses.length > 0) {
      sectionsMap.set('PROMPTS', {
        complimentDraft: getCompliment('PROMPTS'),
        id: 'PROMPTS',
        isSelected: selectedSection === 'PROMPTS',
        title: 'Prompts',
      });
    }
    if (localMatch.otherUserProfile.userMemeInsights.length > 0) {
      sectionsMap.set('USER_MEME_INSIGHTS', {
        complimentDraft: getCompliment('USER_MEME_INSIGHTS'),
        id: 'USER_MEME_INSIGHTS',
        isSelected: selectedSection === 'USER_MEME_INSIGHTS',
        title: 'My personality',
      });
    }

    if (
      localMatch.otherUserProfile.ugcUserData.profileUgcMemes.items.length > 0
    ) {
      sectionsMap.set('UGC_MEMES', {
        complimentDraft: getCompliment('UGC_MEMES'),
        id: 'UGC_MEMES',
        isSelected: selectedSection === 'UGC_MEMES',
        title: 'My Memes',
      });
    }

    if (localMatch.otherUserProfile.watchlist.length > 0) {
      sectionsMap.set('WATCHLIST', {
        complimentDraft: getCompliment('WATCHLIST'),
        id: 'WATCHLIST',
        isSelected: selectedSection === 'WATCHLIST',
        title: 'Bingelist',
      });
    }

    if (localMatch.otherUserProfile.artists.length > 0) {
      sectionsMap.set('ARTISTS', {
        complimentDraft: getCompliment('ARTISTS'),
        id: 'ARTISTS',
        isSelected: selectedSection === 'ARTISTS',
        title: 'Playlist',
      });
    }

    queryClient.setQueryData<LocalComplimentData>(
      QueryKeyGenerator.LocalComplimentData(),
      (prev: LocalComplimentData) => {
        return {
          ...prev,
          complimentableSections: sectionsMap,
          currentCompliment: sectionsMap.get(
            route.params.section
          ) as ComplimentItemData,
          meta: {
            ...prev.meta,
            firstName: localMatch.otherUserProfile.firstName,
          },
        };
      }
    );
  }, [localMatch, povList.length, queryClient, route.params.section]);

  useEffect(() => {
    setInitialData();
  }, [setInitialData]);

  const [invoiceTitle, setInvoiceTitle] = useState('');
  // const commonMixPanelProperties = useMemo(() => {
  //   const profileData = localMatch?.otherUserProfile;
  //   if (!profileData) return {};
  //   return {
  //     popular_profile_nudge_shown: false,
  //     // availableItems: totalCompliments,
  //     myUserId: userDetails?.userId ?? -1,
  //     myGender: userDetails?.gender ?? '',
  //     otherUserId: profileData.userId ?? -1,
  //     otherUserGender: profileData?.gender ?? '',
  //     profile_completion: profileData.profileCompletionPercentage,
  //     profile_verified: profileData.isProfileVerified,
  //     photo_count: profileData.userMedia?.length ?? 0,
  //     prompt_count: profileData.bioPromptResponses?.length ?? 0,
  //     profile_likeness: profileData.likeabilityPercentage ?? 0,
  //     reactions_on_profile: profileData.matchActionOnUserCount ?? 0,
  //     is_popular_profile:
  //       profileData?.popularProfileMeta?.isPopularProfile ?? false,
  //   };
  // }, [
  //   localMatch?.otherUserProfile,
  //   // totalCompliments,
  //   userDetails?.gender,
  //   userDetails?.userId,
  // ]);

  // const logComplementEvents = useCallback(
  //   (eventName: string, properties?: Record<string, unknown>) => {
  //     const time_spent =
  //       startTime > 0
  //         ? Math.floor(
  //             Math.max(Date.now() - startTime - totalBackgroundTime, 0) / 1000
  //           )
  //         : 0;
  //     AnalyticsManager.logEvent({
  //       eventType: EventEnum.RizzCenter,
  //       eventName,
  //       properties: {
  //         ...commonMixPanelProperties,
  //         ...(properties ?? {}),
  //         time_spent,
  //         // compliment_balance: totalCompliments,
  //         // has_compliment_balance: totalCompliments > 0,
  //         // screen_ab_exp_variant: userType,
  //         screen_ab_exp_name: 'ai_compliment_variant',
  //         screen_ab_platform: 'Firebase',
  //         // eligible_for_ai_compliment,
  //       },
  //     });
  //   },
  //   [
  //     commonMixPanelProperties,
  //     // eligible_for_ai_compliment,
  //     startTime,
  //     totalBackgroundTime,
  //     // totalCompliments,
  //     // userType,
  //   ]
  // );

  const onPaymentSuccess = useCallback(
    (
      type: PurchasableGroupTypes | '',
      label: string,
      didBuyAnything?: boolean
    ) => {
      if (didBuyAnything) {
        setType(type);
        setInvoiceTitle(label);
        setIsInvoiceModalVisible(true);
      }
    },
    []
  );

  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const onTap0Count = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (availableItems && availableItems.itemsAvailable.compliment < 1) {
      // AnalyticsManager.logEvent({
      //   eventType: EventEnum.MatchRecCard,
      //   eventName: 'compliments tab',
      //   properties: {
      //     section: 'Balance',
      //     screen_ab_exp_variant: userType,
      //     screen_ab_exp_name: 'ai_compliment_variant',
      //     screen_ab_platform: 'Firebase',
      //     eligible_for_ai_compliment: eligible_for_ai_compliment,
      //   },
      // });
      navigation.navigate('Monetization', {
        screen: 'Pricing',
        params: {
          groupType: 'POKE',
          isSwipeable: false,
          onSuccess: onPaymentSuccess,
          source: 'Profilerec Poke',
          forAiCompliment:
            localMatch?.otherUserProfile?.gender === 'Female' &&
            userDetails?.gender === 'Male',
        },
      });
    }
  };

  const callNextProfileAction = useRef(false);
  const navigateBack = useCallback(() => {
    navigation.dispatch(StackActions.pop());
  }, [navigation]);

  const navigateBackMain = useCallback(() => {
    navigation.dispatch(StackActions.popToTop());
  }, [navigation]);

  //Poke Continuous Flow
  const navigateToPokeNextProfile = useCallback(() => {
    successSheetRef.current?.dismiss();
    if (callNextProfileAction.current) return;
    callNextProfileAction.current = true;
    const queryKey = QueryKeyGenerator.PokeProfiles();
    const data = queryClient.getQueryData<ToPokeProfilesQueryData>(queryKey);
    const filterList = data?.suggestions ?? [];
    const liveIndex = filterList.findIndex(
      (p) =>
        p?.otherUserProfile?.userId === localMatch?.otherUserProfile?.userId
    );
    let nextIndex: number = 0;
    if (liveIndex >= 0) {
      nextIndex = liveIndex + 1;
    }
    if (nextIndex >= filterList.length) {
      return navigateBackMain();
    }
    const nextMatch = filterList[nextIndex];
    const isSameProfile =
      nextMatch?.otherUserProfile?.userId ===
      userProfile?.otherUserProfile?.userId;
    if (!nextMatch || isSameProfile) {
      return navigateBackMain();
    }
    navigateBack();
    if (nextMatch) {
      return navigation.replace('PokeProfile', {
        type: 'pending',
        parent: 'meme-swipe',
        pokeProfile: nextMatch,
      });
    } else {
      return navigateBack();
    }
  }, [
    localMatch?.otherUserProfile?.userId,
    navigateBack,
    navigateBackMain,
    navigation,
    queryClient,
    userProfile?.otherUserProfile?.userId,
  ]);

  const { mutate: sendPokeMutation } = useSendPoke({
    onSuccess: () => {
      successSheetRef.current?.present();
    },
  });

  const onPressPoke = useCallback(
    (message: string) => {
      Keyboard.dismiss();
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      if (!message) {
        return;
      }
      message = message.trim();
      if (totalPoke > 0) {
        sendPokeMutation({
          otherUserId: localMatch?.otherUserProfile.userId ?? -1,
          pokeNote: message.replaceAll('\n', ' '),
          isHidden: false,
        });
      } else {
        navigation.navigate('Monetization', {
          screen: 'Pricing',
          params: {
            groupType: 'POKE',
            isSwipeable: false,
            onSuccess: onPaymentSuccess,
            source: 'Profilerec Poke',
          },
        });
      }
    },
    [
      localMatch?.otherUserProfile.userId,
      navigation,
      onPaymentSuccess,
      sendPokeMutation,
      totalPoke,
    ]
  );

  const [keyboardHeight, setKeyboardHeight] = useState(0);
  useEffect(() => {
    const listenerShow = Keyboard.addListener('keyboardDidShow', (event) =>
      setKeyboardHeight(event.endCoordinates.height)
    );
    const listenerHide = Keyboard.addListener('keyboardDidHide', () =>
      setKeyboardHeight(0)
    );
    return () => {
      listenerShow.remove();
      listenerHide.remove();
    };
  }, []);

  return (
    <ScreenFrame colors={gradients.primaryWhite} shouldCloseKeyboard={false}>
      <View
        style={{
          flex: 1,
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <ComplimentHeader
          forPoke
          navigateToPrevScreen={navigateToPrevScreen}
          eligibleForAiCompliment={
            localMatch?.otherUserProfile?.gender === 'Female' &&
            userDetails?.gender === 'Male'
          }
          onTap0Count={onTap0Count}
        />
        <KeyboardAdjustableFrame
          style={{
            marginBottom: keyboardHeight > 0 ? 8 : 24,
          }}
        >
          <ScrollView
            ref={scrollRef}
            automaticallyAdjustContentInsets
            bounces={false}
            keyboardShouldPersistTaps={'always'}
            contentContainerStyle={{
              flexGrow: 1,
              flex: 1,
            }}
          >
            <RenderedCompliment
              userProfile={userProfile}
              initialParams={{
                index,
                section: selectedSection,
                memes,
              }}
            />
          </ScrollView>
          <View
            style={{
              paddingBottom:
                Platform.OS === 'ios' ? (keyboardHeight > 300 ? 16 : 0) : 0,
              paddingTop: 8,
            }}
          >
            <ComplimentSection
              forPoke
              fromAICompliment
              showAICompliment
              matchUserId={localMatch.otherUserProfile.userId}
              onPressSend={onPressPoke}
            />
          </View>
        </KeyboardAdjustableFrame>
      </View>
      <BottomSheet
        ref={successSheetRef}
        enablePanDownToClose={false}
        handleIndicatorStyle={{ opacity: 0 }}
        snapPoints={['100%']}
        backgroundStyle={{
          backgroundColor: colors.background.tidalGreen,
        }}
      >
        <SchmoozedYouSheet
          showClose
          action="poke"
          forShortcut={false}
          metaText={`It's their turn now!`}
          name={localMatch ? localMatch.otherUserProfile.firstName : ''}
          navigateToShortcutNextProfile={navigateToPokeNextProfile}
          userId={localMatch.otherUserProfile.userId}
          photoUrl={
            localMatch ? localMatch.otherUserProfile.userMedia[0].photoUrl : ''
          }
        />
      </BottomSheet>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={isInvoiceModalVisible}
      >
        <PaymentSuccessInfoModal
          groupType={type}
          message={`${invoiceTitle}. Start sending now`}
          onClose={() => setIsInvoiceModalVisible(false)}
        />
      </Modal>
    </ScreenFrame>
  );
};

export default PokeComplimentScreen;
