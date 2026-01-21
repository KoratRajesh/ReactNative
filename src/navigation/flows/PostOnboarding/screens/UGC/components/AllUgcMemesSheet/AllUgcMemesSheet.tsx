import { useCallback, useMemo, useRef, useState } from 'react';
import { View, Pressable } from 'react-native';

import { useFetchOtherUserUgcMemes } from '@hooks';
import { FlatList } from 'react-native-gesture-handler';
import type { Props } from './types';
import { PinIcon, Show, StyledText } from '@components';
import styles from './styles';
import AnimatedLottieView from 'lottie-react-native';
import UgcSingleMeme from '../../screens/MemeProfile/components/UgcSingleMeme';
import { useNavigation } from '@react-navigation/native';
import { colors, dimensions } from '@foundation';
import FastImage from '@d11/react-native-fast-image';
import { MatchSuggestionScreenNavigationProp } from '../../../MatchRec/types';
import { capitalizeFirstLetter } from '@utils';
import { AnalyticsManager, EventEnum } from '@managers';
const overAllMargin = 4;
const AllUgcMemesSheet = ({
  title,
  otherUserId,
  variant,
  profileNudgePrompted = false,
  flow,
  startTime = 0,
  backgroundTime = 0,
  show2xBlocker = false,
  profileID,
  userProfile,
  undoProfile,
  undoFrom,
  aiSearchProfile,
}: Props) => {
  const [imageDimensions, setImageDimensions] = useState({
    height: 0,
    width: 0,
  });
  const {
    data: memes,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useFetchOtherUserUgcMemes({ otherUserId });
  const navigation = useNavigation<MatchSuggestionScreenNavigationProp>();

  const flatlistRef = useRef<FlatList>(null);
  const ugcMemes = useMemo(() => {
    if (!memes) return [];
    return memes.pages.flatMap((page) => page.profileUgcMemes.items);
  }, [memes]);

  const navigateToMemesPreview = useCallback(
    (index: number) => {
      if (flow === 'self-profile') {
        // navigation.navigate('UGC', {
        //   screen: 'UgcMemePreview',
        //   params: { index, publishSection: 1 },
        // });
      } else {
        AnalyticsManager.logEvent({
          eventType: EventEnum.Preview,
          eventName: 'Section clicked',
          properties: {
            section: 'UGC_MEMES',
            from: variant === 'green' ? 'PR' : 'SY',
          },
        });
        navigation.navigate('MediaPreviews', {
          otherUserId,
          field: 'UGC_MEMES',
          index,
          matchType: show2xBlocker
            ? 'schmooze'
            : variant === 'green'
            ? 'pending'
            : 'schmooze',
          profileNudgePrompted,
          startTime: Math.max(startTime - backgroundTime, 0),
          profileID,
          userProfile,
          undoProfile,
          sourceName: profileNudgePrompted
            ? userProfile
              ? 'Shortcut Profile | Popular Nudge'
              : 'U1 Profile | Popular Nudge'
            : userProfile
            ? 'Shortcut Profile'
            : 'U1 Profile',
          undoFrom: undoFrom,
          aiSearchProfile: aiSearchProfile,
        });
      }
    },
    [
      flow,
      variant,
      navigation,
      otherUserId,
      show2xBlocker,
      profileNudgePrompted,
      startTime,
      backgroundTime,
      profileID,
      userProfile,
      undoProfile,
      undoFrom,
      aiSearchProfile,
    ]
  );

  const handleLoadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  const renderItem = ({ item, index }) => {
    const isVideo = item.mediaType === 'video';
    return (
      <Pressable
        onLayout={(e) => setImageDimensions(e.nativeEvent.layout)}
        onPress={() => navigateToMemesPreview(index)}
      >
        <UgcSingleMeme index={index} item={item} showFooter={false} />

        <Show when={item.isPinned}>
          <View style={styles.pin}>
            <PinIcon
              color={colors.common.white}
              fillColor={colors.common.white}
              size={dimensions[4]}
            />
          </View>
        </Show>
        <Show when={isVideo}>
          <FastImage
            source={require('@images/UGCFlow/MemePreview.webp')}
            style={[
              styles.playButton,
              {
                top: imageDimensions.height / 2 - 16,
                left: imageDimensions.width / 2 - 16,
              },
            ]}
          />
        </Show>
      </Pressable>
    );
  };

  const renderFooter = () => {
    if (!hasNextPage) return null;
    return (
      <View style={{ padding: 16 }}>
        {isFetchingNextPage ? (
          <AnimatedLottieView
            autoPlay
            cacheComposition
            loop
            source={require('@lottie/common/loader.json')}
            style={styles.loader}
          />
        ) : null}
      </View>
    );
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.header}>
        <StyledText variant="h4">{capitalizeFirstLetter(title)}</StyledText>
      </View>
      <FlatList
        ref={flatlistRef}
        scrollToOverflowEnabled
        ListFooterComponent={renderFooter}
        ListHeaderComponent={() => <View style={{ height: overAllMargin }} />}
        data={ugcMemes}
        keyExtractor={(_, index) => index.toString()}
        numColumns={2}
        renderItem={renderItem}
        scrollEventThrottle={16}
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: overAllMargin,
          paddingBottom: 32,
        }}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.1}
      />
    </View>
  );
};

export default AllUgcMemesSheet;
