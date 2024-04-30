import {
  ReactNode,
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Keyboard, Modal, View } from 'react-native';
import { StackActions } from '@react-navigation/native';
import { ScrollView } from 'react-native-gesture-handler';
import Toast from 'react-native-toast-message';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AnalyticsManager, EventEnum } from '@managers';
import { colors, dimensions } from '@foundation';
import { BottomSheet, BottomSheetRef, ScreenFrame } from '@components';
import {
  useFetchAvailableItems,
  usePendingMatches,
  useReactToMatchMutation,
  useFetchInitData,
} from '@hooks';

import { KeyboardAdjustableFrame } from '@navigation/flows/PostOnboarding/screens/ChatMessages/components';

import {
  Bingelist,
  ChipSection,
  Memes,
  PhotoDump,
  Playlist,
  PovMemes,
  Prompt,
} from './components';
import { PaymentInvoiceModal } from '../../components';
import ComplimentHeader from '../../components/profile/PendingMatchCard/components/ComplimentHeader';

import { Compliment, PurchasableGroupTypes } from '@types';
import { ComplimentGetter, SectionType, type Props } from './types';

import styles from './styles';
import { SchmoozedYouSheet } from '../MatchRec/components';
import { ReactToMatchData } from '@api/v1/matches/types';
import { SelectedSectionProvider, SelectedSectionTypes } from './providers';
import {
  SelectedSectionSetterContext,
  SelectedSectionValueContext,
} from './providers';

export const ComplimentContext = createContext<ComplimentGetter>({
  name: '',
  index: 0,
  section: '',
});

const ComplimentScreen = ({ navigation, route }: Props) => {
  const { index, section: selectedSection } = route.params;
  const { data: availableItems } = useFetchAvailableItems();
  const successSheetRef = useRef<BottomSheetRef>(null);
  const { top } = useSafeAreaInsets();
  const [compliments, setCompliments] = useState<Compliment[]>();
  const [isInvoiceModalVisible, setIsInvoiceModalVisible] = useState(false);

  const { data: excludeComplimentOnPovCardTypes } = useFetchInitData({
    select: (data) => data.excludeComplimentOnPovCardTypes,
  });
  const { mutate } = useReactToMatchMutation({
    onSuccess: (data) => {
      const complimentsLeft = data.itemsAvailable.compliment;
      setTimeout(() => {
        Toast.show({
          topOffset: top * 2,
          type: 'infoToast',
          props: {
            text1: `${complimentsLeft} Compliments left`,
          },
        });
      }, 1500);
    },
  });

  const [type, setType] = useState<PurchasableGroupTypes | ''>('');
  const selectedSectionValue = useContext(SelectedSectionValueContext);
  const setSelectedContext = useContext(SelectedSectionSetterContext);
  console.log(selectedSectionValue, setSelectedContext);

  const { data: matchList } = usePendingMatches({
    select: (data) => data.pendingMatchList,
    notifyOnChangeProps: ['data'],
  });
  const localMatch = useMemo(() => {
    if (!matchList) return null;
    return matchList[0];
  }, [matchList]);

  const complimentableSections: SelectedSectionTypes.ProviderValue =
    useMemo(() => {
      const sectionsMap: SelectedSectionTypes.ProviderValue = new Map<
        SectionType,
        SelectedSectionTypes.ProviderData
      >();
      if (!localMatch) return sectionsMap;
      return null;
      // if (localMatch.otherUserProfile.watchlist.length > 0)
      //   sections.push('WATCHLIST');
      // if (localMatch.otherUserProfile.artists.length > 0)
      //   sections.push('ARTISTS');
      // if (route.params.meta?.meme) sections.push('UGC_MEMES');
      // if (
      //   localMatch.matchCompatibility.pov.filter(
      //     (p) => !excludeComplimentOnPovCardTypes?.includes(p.cardType)
      //   ).length > 0
      // )
      //   sections.push('POV_MEMES');
      // if (localMatch.otherUserProfile.userMedia.length > 0)
      //   sections.push('PHOTO_DUMP');
      // if (localMatch.otherUserProfile.bioPromptResponses.length > 0)
      //   sections.push('PROMPTS');

      // return sections;
    }, [localMatch]);

  const [invoiceTitle, setInvoiceTitle] = useState('');

  const logEvents = useCallback(
    (eventName: string, properties?: Record<string, unknown>) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.RizzCenter,
        eventName,
        properties: properties ?? undefined,
      });
    },
    []
  );

  const onPaymentSuccess = (
    type: PurchasableGroupTypes | '',
    label: string
  ) => {
    setType(type);
    setInvoiceTitle(label);
    setIsInvoiceModalVisible(true);
  };

  const reactToMatch = (compliment: Compliment) => {
    if (availableItems && availableItems.itemsAvailable.compliment < 1) {
      logEvents('Rizz Purchase Screen Appeared V2');
      navigation.navigate('Monetization', {
        screen: 'Pricing',
        params: {
          groupType: 'COMPLIMENT',
          isSwipeable: false,
          onSuccess: onPaymentSuccess,
        },
      });
    } else {
      if (compliment.message.length > 0) {
        const compliments: Compliment[] = [];

        compliments.push(compliment);
        Keyboard.dismiss();
        successSheetRef.current?.present();
        setTimeout(() => {
          navigation.dispatch(StackActions.popToTop());
        }, 2500);
        setCompliments(compliments);
      }
    }
  };

  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const contextValue = useMemo(() => {
    return {
      index,
      name: localMatch?.otherUserProfile.firstName ?? '',
      section: selectedSection,
    };
  }, [index, localMatch?.otherUserProfile.firstName, selectedSection]);

  const onDismissSuccessModal = () => {
    const nudgePrompted = route.params.nudgePrompted ?? false;
    const complimentedFromPopularNudge = route.params.flow === 'popular-nudge';
    logEvents('Complement sent', {
      userId: localMatch?.otherUserProfile.userId,
      section: selectedSection,
      availableItems: availableItems?.itemsAvailable.compliment,
    });
    const complimentPayload: ReactToMatchData = {
      status: 'compliment',
      matchReaction: 'compliment',
      screenType: 'PENDING_MATCH',
      popularProfileNudgeMeta: {
        nudgedFor: complimentedFromPopularNudge ? 'COMPLIMENT' : 'NA',
        userAction: nudgePrompted
          ? complimentedFromPopularNudge
            ? 'REACTED'
            : 'SKIPPED'
          : 'NA',
        nudgePrompted,
      },
      userActions: {
        compliments,
      },
    };
    mutate({
      matchId: localMatch?.otherUserProfile.userId ?? 0,
      payload: complimentPayload,
    });
  };

  const wrapperStyles = { paddingTop: Math.max(dimensions[12], top) };

  if (!localMatch) {
    return;
  }

  let componentToRender: ReactNode = null;
  switch (selectedSection) {
    case 'WATCHLIST':
      componentToRender = (
        <Bingelist
          bingeList={localMatch.otherUserProfile.watchlist}
          index={index}
          reactToMatch={reactToMatch}
        />
      );
      break;
    case 'ARTISTS':
      componentToRender = (
        <Playlist
          index={index}
          playlist={localMatch.otherUserProfile.artists}
          reactToMatch={reactToMatch}
        />
      );
      break;
    case 'POV_MEMES':
      componentToRender = (
        <PovMemes
          index={index}
          reactToMatch={reactToMatch}
          povMemes={localMatch.matchCompatibility.pov.filter(
            (p) => !excludeComplimentOnPovCardTypes?.includes(p.cardType)
          )}
        />
      );
      break;
    case 'PHOTO_DUMP':
      componentToRender = (
        <PhotoDump
          index={index}
          photos={localMatch.otherUserProfile.userMedia}
          reactToMatch={reactToMatch}
        />
      );
      break;
    case 'PROMPTS':
      componentToRender = (
        <Prompt
          index={index}
          prompt={localMatch.otherUserProfile.bioPromptResponses[index].prompt}
          reactToMatch={reactToMatch}
          answer={
            localMatch.otherUserProfile.bioPromptResponses[index].response
          }
        />
      );
      break;
    case 'UGC_MEMES':
      componentToRender = (
        <Memes meme={route.params.meta?.meme} reactToMatch={reactToMatch} />
      );
      break;
    default:
      break;
  }
  return (
    <SelectedSectionProvider initialValue={complimentableSections}>
      <ComplimentContext.Provider value={contextValue}>
        <ScreenFrame
          colors={[colors.white, colors.white]}
          shouldCloseKeyboard={false}
        >
          <View style={[styles.wrapper, wrapperStyles]}>
            <ComplimentHeader navigateToPrevScreen={navigateToPrevScreen} />
            <KeyboardAdjustableFrame style={{ marginBottom: 20 }}>
              <ScrollView
                contentContainerStyle={{ flex: 1 }}
                keyboardDismissMode="none"
                keyboardShouldPersistTaps={'always'}
              >
                <ChipSection complimentableSections={[]} />
                {componentToRender}
              </ScrollView>
            </KeyboardAdjustableFrame>
          </View>
          <BottomSheet
            ref={successSheetRef}
            backgroundStyle={{ backgroundColor: colors.tidalGreen }}
            enablePanDownToClose={false}
            handleIndicatorStyle={{ opacity: 0 }}
            snapPoints={['100%']}
            onDismiss={onDismissSuccessModal}
          >
            <SchmoozedYouSheet
              metaText={`Compliment sent! It’s their turn now :)`}
              name={localMatch ? localMatch.otherUserProfile.firstName : ''}
              userId={localMatch.otherUserProfile.userId}
              photoUrl={
                localMatch
                  ? localMatch.otherUserProfile.userMedia[0].photoUrl
                  : ''
              }
            />
          </BottomSheet>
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
        </ScreenFrame>
      </ComplimentContext.Provider>
    </SelectedSectionProvider>
  );
};

export default ComplimentScreen;
