import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BottomSheet,
  BottomSheetProvider,
  BottomSheetRef,
  Divider,
  ScreenFrame,
  Show,
} from '@components';
import { colors, dimensions } from '@foundation';
import { Modal, View } from 'react-native';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  BingeList,
  Header,
  PhotoDump,
  Playlist,
  PovMemes,
  Prompt,
} from './components';
import {
  useFetchAvailableItems,
  usePendingMatches,
  useReactToMatchMutation,
  useSchmoozedYouMatches,
} from '@hooks';
import type { Props, ScrollToComponent, ViewOffsets } from './types';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { SchmoozedYouSheet } from '../MatchSuggestion/components';
import { Compliment } from '@types';
import { StackActions } from '@react-navigation/native';
import { PaymentInvoiceModal } from '../../components';
import { AnalyticsManager, EventEnum } from '@managers';
import { MatchProfile } from '@api/v3/matches/types';

const MatchRizz = ({ navigation, route }: Props) => {
  const { data: availableItems } = useFetchAvailableItems();
  const { top, bottom } = useSafeAreaInsets();
  const wrapperStyles = {
    paddingTop: Math.max(top, dimensions[12]),
    paddingBottom: Math.max(bottom, dimensions[5]),
  };

  /* This is done because react hooks can not be called conditionally and we need to call useSchmoozedYouMatches and usePendingMatches conditionally. 
  This is a temporary fix and we need to find a better solution for this.
   */

  const { data: pendingMatchList } = usePendingMatches();
  const { data: schmoozedYouList } = useSchmoozedYouMatches();

  const schmoozedYouMatchList = useMemo(() => {
    if (!schmoozedYouList) return [];
    return schmoozedYouList.pages.flatMap((page) => page.schmoozedYouMatches);
  }, [schmoozedYouList]);

  const matchList =
    route.params.rizzedFrom === 'profileRec'
      ? pendingMatchList
      : schmoozedYouMatchList;

  const { mutate } = useReactToMatchMutation({});

  const [offsets, setOffsets] = useState<{ [key: string]: ViewOffsets }>({});
  const scrollRef = useRef<KeyboardAwareScrollView>(null);
  const [localMatchData, setLocalMatchData] = useState<MatchProfile>();
  const [compliments, setCompliments] = useState<Compliment[]>();
  const [isInvoiceModalVisible, setIsInvoiceModalVisible] = useState(false);

  const [type, setType] = useState<
    'SUPERLIKE' | 'COMPLIMENT' | 'TWO_X_MEMES' | 'SUBSCRIPTION' | ''
  >('');
  const [invoiceTitle, setInvoiceTitle] = useState('');
  const schmoozedYouRef = useRef<BottomSheetRef>(null);

  const getHasData = (field?: string | Array<unknown>) => {
    return !!field && field.length > 0;
  };

  const logEvents = (
    eventName: string,
    properties?: Record<string, unknown>
  ) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.RizzCenter,
      eventName,
      properties: properties ?? undefined,
    });
  };
  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const setOffsetsState = (
    component: ScrollToComponent,
    event: ViewOffsets
  ) => {
    setOffsets({ ...offsets, [component]: event });
  };
  const scrollToComponent = useCallback(
    (component: ScrollToComponent) => {
      if (offsets[component]) {
        const { y } = offsets[component];

        scrollRef.current?.scrollToPosition(0, y, true);
      }
    },
    [offsets]
  );

  useEffect(() => {
    setTimeout(() => {
      scrollToComponent(route.params.component);
    }, 200);
  }, [route.params, scrollToComponent]);
  useEffect(() => {
    if (matchList) {
      setLocalMatchData(matchList[0]);
    }
  }, [matchList]);

  if (!localMatchData) {
    return null;
  }

  const name = localMatchData ? localMatchData.otherUserProfile.firstName : '';
  const { component, index } = route.params;

  const getScrollToIndex = (section: ScrollToComponent) => {
    return component === section && index ? index : -1;
  };
  const scrollToInput = (reactNode, component: string) => {
    logEvents('Add your compliment', {
      userId: localMatchData.otherUserProfile.userId,
      section: component,
      availableItems: availableItems?.itemsAvailable.compliment,
    });
    if (scrollRef.current) {
      scrollRef.current.scrollToFocusedInput(reactNode, 150);
    }
  };
  const onDismiss = () => {
    logEvents('Complement sent', {
      userId: localMatchData.otherUserProfile.userId,
      section: route.params.component,
      availableItems: availableItems?.itemsAvailable.compliment,
    });
    mutate({
      matchId: localMatchData.otherUserProfile.userId,
      status: 'compliment',
      type:
        route.params.rizzedFrom === 'profileRec'
          ? 'pendingMatch'
          : 'schmoozedYou',
      userActions: {
        compliments,
      },
    });
    navigation.dispatch(StackActions.popToTop());
  };

  const onPaymentSuccess = (
    type: 'SUPERLIKE' | 'COMPLIMENT' | 'TWO_X_MEMES' | 'SUBSCRIPTION' | '',
    label: string
  ) => {
    setType(type);
    setInvoiceTitle(label);
    setIsInvoiceModalVisible(true);
  };

  const reactToMatch = (compliment: Compliment) => {
    if (availableItems && availableItems.itemsAvailable.compliment < 1) {
      logEvents('Rizz Purchase Screen Appeared');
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
        schmoozedYouRef.current?.present();
        setTimeout(() => {
          schmoozedYouRef.current?.dismiss();
        }, 2500);
        setCompliments(compliments);
      }
    }
  };

  return (
    <BottomSheetProvider>
      <ScreenFrame colors={[colors.white, colors.white]}>
        <View style={[styles.wrapper, wrapperStyles]}>
          <Header navigateToPrevScreen={navigateToPrevScreen} />
          <KeyboardAwareScrollView
            ref={scrollRef}
            contentContainerStyle={styles.innerWrapper}
            extraScrollHeight={50}
            keyboardDismissMode="none" // to avoid keyboard dismiss by drag
            keyboardShouldPersistTaps={'always'}
            scrollEventThrottle={8} // to handle smooth scroll of the scrollview
            showsVerticalScrollIndicator={false}
          >
            <View
              onLayout={(event) => {
                const { height, y } = event.nativeEvent.layout;
                setOffsetsState('photoDump', { height, y });
              }}
            >
              <PhotoDump
                index={getScrollToIndex('photoDump')}
                name={name}
                photos={localMatchData.otherUserProfile.userMedia}
                reactToMatch={reactToMatch}
                onFocused={scrollToInput}
              />
            </View>
            <SectionDivider />
            <View
              onLayout={(event) => {
                const { height, y } = event.nativeEvent.layout;
                setOffsetsState('povMemes', { height, y });
              }}
            >
              <PovMemes
                index={getScrollToIndex('povMemes')}
                name={name}
                povMemes={localMatchData.matchCompatibility.pov}
                reactToMatch={reactToMatch}
                onFocused={scrollToInput}
              />
            </View>
            <Show
              when={
                getHasData(localMatchData.otherUserProfile.bio) &&
                getHasData(localMatchData.otherUserProfile.prompt)
              }
            >
              <>
                <SectionDivider />
                <View
                  onLayout={(event) => {
                    const { height, y } = event.nativeEvent.layout;
                    setOffsetsState('prompts', { height, y });
                  }}
                >
                  <Prompt
                    answer={localMatchData.otherUserProfile.bio}
                    name={name}
                    prompt={localMatchData.otherUserProfile.prompt}
                    reactToMatch={reactToMatch}
                    onFocused={scrollToInput}
                  />
                </View>
              </>
            </Show>
            <Show when={getHasData(localMatchData.otherUserProfile.watchlist)}>
              <>
                <SectionDivider />
                <View
                  onLayout={(event) => {
                    const { height, y } = event.nativeEvent.layout;
                    setOffsetsState('watchList', { height, y });
                  }}
                >
                  <BingeList
                    bingeList={localMatchData.otherUserProfile.watchlist}
                    index={getScrollToIndex('watchList')}
                    name={name}
                    reactToMatch={reactToMatch}
                    onFocused={scrollToInput}
                  />
                </View>
              </>
            </Show>
            <Show when={getHasData(localMatchData.otherUserProfile.artists)}>
              <>
                <SectionDivider />
                <View
                  onLayout={(event) => {
                    const { height, y } = event.nativeEvent.layout;
                    setOffsetsState('artists', { height, y });
                  }}
                >
                  <Playlist
                    index={getScrollToIndex('artists')}
                    name={name}
                    playlist={localMatchData.otherUserProfile.artists}
                    reactToMatch={reactToMatch}
                    onFocused={scrollToInput}
                  />
                </View>
              </>
            </Show>
          </KeyboardAwareScrollView>
        </View>
        <BottomSheet
          ref={schmoozedYouRef}
          backgroundStyle={{ backgroundColor: colors.tidalGreen }}
          enablePanDownToClose={false}
          handleIndicatorStyle={{ opacity: 0 }}
          snapPoints={['100%']}
          onDismiss={onDismiss}
        >
          <SchmoozedYouSheet
            metaText={`Compliment sent! It’s their turn now :)`}
            userId={localMatchData.otherUserProfile.userId}
            name={
              localMatchData ? localMatchData.otherUserProfile.firstName : ''
            }
            photoUrl={
              localMatchData
                ? localMatchData.otherUserProfile.userMedia[0].photoUrl
                : ''
            }
          />
        </BottomSheet>
        <Modal transparent visible={isInvoiceModalVisible}>
          <PaymentInvoiceModal
            title={invoiceTitle}
            type={type}
            onClose={() => setIsInvoiceModalVisible(false)}
          />
        </Modal>
      </ScreenFrame>
    </BottomSheetProvider>
  );
};

export default MatchRizz;

const SectionDivider = () => (
  <View style={{ marginTop: 8, paddingHorizontal: 20 }}>
    <Divider color={colors.dividerBlue} />
  </View>
);
