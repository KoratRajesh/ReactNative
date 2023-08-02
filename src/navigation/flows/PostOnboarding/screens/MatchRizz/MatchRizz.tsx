import { useCallback, useEffect, useRef, useState } from 'react';
import { Divider, ScreenFrame, Show } from '@components';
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
import { useMatchSuggestionsQuery } from '@hooks';
import { ScrollView } from 'react-native-gesture-handler';
import { Props, ScrollToComponent, ViewOffsets } from './types';

const MatchRizz = ({ route }: Props) => {
  console.log(route.params);
  const { top, bottom } = useSafeAreaInsets();
  const wrapperStyles = {
    paddingTop: Math.max(top, dimensions[12]),
    paddingBottom: Math.max(bottom, dimensions[5]),
  };

  const { data: matchList } = useMatchSuggestionsQuery({
    select: (state) => state.pendingMatchList,
  });

  const [offsets, setOffsets] = useState<{ [key: string]: ViewOffsets }>({});
  const scrollRef = useRef<ScrollView>(null);

  const getHasData = (field?: string | Array<unknown>) => {
    return !!field && field.length > 0;
  };

  const setOffsetsState = (
    component: ScrollToComponent,
    event: ViewOffsets
  ) => {
    const temp = { ...offsets };
    setOffsets({ ...temp, [component]: event });
  };
  const scrollToComponent = useCallback(
    (component: ScrollToComponent) => {
      if (offsets[component]) {
        const { y } = offsets[component];
        scrollRef.current?.scrollTo({
          animated: true,
          y,
        });
      }
    },
    [offsets]
  );

  useEffect(() => {
    setTimeout(() => {
      scrollToComponent('artists');
    }, 1000);
  }, [scrollToComponent]);

  if (!matchList) {
    return null;
  }
  const name = matchList[0].otherUserProfile.firstName;
  const { component, index } = route.params;

  const getScrollToIndex = (section: ScrollToComponent) => {
    return component === section && index ? index : -1;
  };

  return (
    <ScreenFrame colors={[colors.white, colors.white]}>
      <View style={[styles.wrapper, wrapperStyles]}>
        <Header />
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.innerWrapper}
          showsVerticalScrollIndicator={false}
        >
          <View
            onLayout={(event) => {
              const { height, y } = event.nativeEvent.layout;
              console.log(height, y);
              setOffsetsState('photoDump', { height, y });
            }}
          >
            <PhotoDump
              index={getScrollToIndex('photoDump')}
              name={name}
              photos={matchList[0].otherUserProfile.userMedia}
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
                />
              </View>
            </>
          </Show>
        </ScrollView>
      </View>
    </ScreenFrame>
  );
};

export default MatchRizz;

const SectionDivider = () => (
  <View style={{ marginTop: 8, paddingHorizontal: 20 }}>
    <Divider color={colors.dividerBlue} />
  </View>
);
