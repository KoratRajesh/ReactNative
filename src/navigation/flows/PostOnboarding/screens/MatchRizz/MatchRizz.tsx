import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BottomSheet,
  BottomSheetProvider,
  BottomSheetRef,
  Divider,
  ScreenFrame,
  Show,
} from '@components';
import { colors, dimensions } from '@foundation';
import { View } from 'react-native';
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
import { useMatchSuggestionsQuery, useReactToMatchMutation } from '@hooks';
import { MatchProfile, Props, ScrollToComponent, ViewOffsets } from './types';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { SchmoozedYouSheet } from '../MatchSuggestion/components';
import { Compliment } from '@types';
import { StackActions } from '@react-navigation/native';

const MatchRizz = ({ navigation, route }: Props) => {
  const { top, bottom } = useSafeAreaInsets();
  const wrapperStyles = {
    paddingTop: Math.max(top, dimensions[12]),
    paddingBottom: Math.max(bottom, dimensions[5]),
  };

  const { data: matchList } = useMatchSuggestionsQuery({
    select: (state) =>
      route.params.rizzedFrom === 'profileRec'
        ? state.pendingMatchList
        : state.schmoozedYouMatchList,
  });

  const { mutate } = useReactToMatchMutation();

  const [offsets, setOffsets] = useState<{ [key: string]: ViewOffsets }>({});
  const scrollRef = useRef<KeyboardAwareScrollView>(null);
  const [localMatchData, setLocalMatchData] = useState<MatchProfile>();
  const schmoozedYouRef = useRef<BottomSheetRef>(null);

  const getHasData = (field?: string | Array<unknown>) => {
    return !!field && field.length > 0;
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

  if (!matchList) {
    return null;
  }

  const name = matchList[0].otherUserProfile.firstName;
  const { component, index } = route.params;

  const getScrollToIndex = (section: ScrollToComponent) => {
    return component === section && index ? index : -1;
  };
  const scrollToInput = (reactNode) => {
    if (scrollRef.current) {
      scrollRef.current.scrollToFocusedInput(reactNode, 150);
    }
  };

  const reactToMatch = (compliment: Compliment) => {
    const compliments: Compliment[] = [];
    compliments.push(compliment);
    mutate({
      matchId: matchList[0].otherUserProfile.userId,
      status: 'compliment',
      userActions: {
        compliments,
      },
    });
    schmoozedYouRef.current?.present();
    setTimeout(() => {
      schmoozedYouRef.current?.dismiss();
    }, 2500);
    // navigation.dispatch(StackActions.popToTop());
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
                photos={matchList[0].otherUserProfile.userMedia}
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
                povMemes={matchList[0].matchCompatibility.pov}
                reactToMatch={reactToMatch}
                onFocused={scrollToInput}
              />
            </View>
            <Show
              when={
                getHasData(matchList[0].otherUserProfile.bio) &&
                getHasData(matchList[0].otherUserProfile.prompt)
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
                    answer={matchList[0].otherUserProfile.bio}
                    name={name}
                    prompt={matchList[0].otherUserProfile.prompt}
                    reactToMatch={reactToMatch}
                    onFocused={scrollToInput}
                  />
                </View>
              </>
            </Show>
            <Show when={getHasData(matchList[0].otherUserProfile.watchlist)}>
              <>
                <SectionDivider />
                <View
                  onLayout={(event) => {
                    const { height, y } = event.nativeEvent.layout;
                    setOffsetsState('watchList', { height, y });
                  }}
                >
                  <BingeList
                    bingeList={matchList[0].otherUserProfile.watchlist}
                    index={getScrollToIndex('watchList')}
                    name={name}
                    reactToMatch={reactToMatch}
                    onFocused={scrollToInput}
                  />
                </View>
              </>
            </Show>
            <Show when={getHasData(matchList[0].otherUserProfile.artists)}>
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
                    playlist={matchList[0].otherUserProfile.artists}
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
          snapPoints={['100%']}
          onAnimate={(_, to) => {
            if (to === -1) {
              setTimeout(() => {
                navigation.dispatch(StackActions.popToTop());
              }, 200);
            }
          }}
        >
          <SchmoozedYouSheet
            metaText={`Compliment sent! It’s their turn now :)`}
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
