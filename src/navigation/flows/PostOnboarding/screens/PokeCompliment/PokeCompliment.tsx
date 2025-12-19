import { SectionType } from '@api/v1';
import { PurchaseDropOffPayload } from '@api/v1/products/types';
import { BottomSheet, BottomSheetRef, ScreenFrame } from '@components';
import { colors, gradients } from '@foundation';
import {
  ComplimentItemData,
  LocalComplimentData,
  useFetchAvailableItems,
  useFetchInitData,
  useInitDataMutation,
  usePurchaseDropOffMutation,
  useSendPoke,
  useUserDetailsQuery,
} from '@hooks';
import { ToPokeProfilesQueryData } from '@hooks/poke/useToPokeProfiles';
import { AnalyticsManager, EventEnum } from '@managers';
import { KeyboardAdjustableFrame } from '@navigation/flows/PostOnboarding/screens/ChatMessages/components';
import { useQueryClient } from '@providers';
import { StackActions } from '@react-navigation/native';
import { PurchasableGroupTypes } from '@types';
import { QueryKeyGenerator } from '@utils';
import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AppState,
  AppStateStatus,
  Keyboard,
  Modal,
  Platform,
  View,
} from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import ComplimentHeader from '../../components/profile/PendingMatchCard/components/ComplimentHeader';
import {
  ComplimentSection,
  RenderedCompliment,
} from '../Compliment/components';
import { SchmoozedYouSheet } from '../MatchRec/components';
import { PaymentSuccessInfoModal } from '../Monetization/screens/Pricing/components';
import { Props } from './types';

const PokeComplimentScreen = ({ navigation, route }: Props) => {
  const scrollRef = useRef<ScrollView>(null);
  const { index, section: selectedSection, memes, userProfile } = route.params;
  const { data: availableItems } = useFetchAvailableItems();
  const totalPoke = availableItems?.itemsAvailable?.poke ?? 0;
  const successSheetRef = useRef<BottomSheetRef>(null);
  const [isInvoiceModalVisible, setIsInvoiceModalVisible] = useState(false);
  const queryClient = useQueryClient();

  const localMatch = useMemo(() => {
    return userProfile ?? null;
  }, [userProfile]);
  const [totalBackgroundTime, setTotalBackgroundTime] = useState(0);
  const pokeScreenStartTime = useRef<number>(Date.now());
  const isOpenPurchaseScreen = useRef(false);
  const { mutateAsync: markPurchaseDropoff } = usePurchaseDropOffMutation({});
  const callPurchaseDropOffAPI = useCallback(() => {
    const time_spent_ms = Math.floor(
      Math.max(
        Date.now() - pokeScreenStartTime.current - totalBackgroundTime,
        0
      ) / 1000
    );
    const other_user_id = localMatch?.otherUserProfile.userId;
    const dropOffPayload: PurchaseDropOffPayload = {
      drop_off_type: 4,
      flow_name: null,
      product_details: {
        base_plan_identifier: null,
        is_offer: null,
        offer_identifier: null,
        price: null,
        product_group_type: 'POKE',
        product_sku_id: null,
        product_type: null,
        validity_type: null,
      },
      screen_name: null,
      source_name: 'Profilerec Poke',
      time_spent_ms,
    };
    if (other_user_id) dropOffPayload.other_user_id = other_user_id;
    markPurchaseDropoff({ payload: dropOffPayload });
  }, [
    localMatch?.otherUserProfile.userId,
    markPurchaseDropoff,
    totalBackgroundTime,
  ]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('beforeRemove', (e) => {
      if (!isOpenPurchaseScreen.current) {
        callPurchaseDropOffAPI();
      }
      if (e.data.action.type === 'GO_BACK') {
        route.params?.onClose?.();
      }
    });
    return unsubscribe;
  }, [callPurchaseDropOffAPI, navigation, route.params]);

  const appState = useRef(AppState.currentState);
  const backgroundStartTime = useRef<number | null>(null);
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
      AnalyticsManager.logEvent({
        eventType: EventEnum.MatchRecCard,
        eventName: 'poke tab',
        properties: {
          section: 'Balance',
        },
      });
      isOpenPurchaseScreen.current = true;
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
          otherUserId: localMatch?.otherUserProfile.userId,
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

  const { mutate: initDataMutation } = useInitDataMutation();
  const { data: configData } = useFetchInitData();
  const pokeInfo = configData?.userAppConfig?.poke;
  const previousPokeDate = pokeInfo?.previousPokeDate ?? 0;

  const onPressPoke = useCallback(
    (message: string) => {
      if (previousPokeDate < 1) {
        initDataMutation({
          poke: {
            ...pokeInfo,
            previousPokeDate: Date.now(),
          },
        });
      }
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
        isOpenPurchaseScreen.current = true;
        navigation.navigate('Monetization', {
          screen: 'Pricing',
          params: {
            groupType: 'POKE',
            isSwipeable: false,
            onSuccess: onPaymentSuccess,
            source: 'Profilerec Poke',
            otherUserId: localMatch?.otherUserProfile.userId,
          },
        });
      }
    },
    [
      initDataMutation,
      localMatch?.otherUserProfile.userId,
      navigation,
      onPaymentSuccess,
      pokeInfo,
      previousPokeDate,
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
          name={localMatch ? localMatch.otherUserProfile.firstName : ''}
          navigateToShortcutNextProfile={navigateToPokeNextProfile}
          userId={localMatch.otherUserProfile.userId}
          photoUrl={
            localMatch ? localMatch.otherUserProfile.userMedia[0]?.photoUrl : ''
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
