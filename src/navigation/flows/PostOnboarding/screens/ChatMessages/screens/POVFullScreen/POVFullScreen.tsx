import { AnalyticsManager, EventEnum } from '@managers';
import Carousel, { ICarouselInstance } from 'react-native-reanimated-carousel';
import {
  ColoredText,
  CrossIcon,
  PauseIcon,
  PlayIcon,
  ReplyIcon,
  ScreenFrame,
  Show,
  StyledText,
  TopNavIconButton,
  VideoContent,
} from '@components';
import { Dimensions, Pressable, StyleSheet } from 'react-native';
import {
  HandlerStateChangeEvent,
  LongPressGestureHandler,
  LongPressGestureHandlerEventPayload,
  State,
} from 'react-native-gesture-handler';
import { colors, dimensions, gradients } from '@foundation';
import { useEffect, useRef, useState } from 'react';
import { useUserDetailsQuery, useVideoPlayQuery } from '@hooks';

import { Blurhash } from 'react-native-blurhash';
import { CompatibleCategories } from './components';
import FastImage from 'react-native-fast-image';
import { HeartDivider } from '@navigation/flows/PostOnboarding/components/profile/PendingMatchCard/components/Fields/HumorMatch/components/CompatibleCategories/components';
import { LinearGradient } from 'expo-linear-gradient';
import Pagination from '@components/oasis/Carousel/Pagination';
import { Props } from './types';
import { ResizeMode } from 'expo-av';
import { View } from 'react-native';
import { convertBase100ToHex } from '@utils';
import convertToProxy from 'react-native-video-cache';
import { useReplyDetailsDispatcher } from '../../providers';
import { useSharedValue } from 'react-native-reanimated';

const screenWidth = Dimensions.get('window').width;
const POVFullScreen = ({ navigation, route }: Props) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const memes = route.params.data;
  const version = route.params.version;
  const initialIndex = route.params.initialIndex;
  const matchProfilePhoto = route.params.matchProfilePhoto;
  const humorMatchPercentage = route.params.humorPercentage;
  const povMessageId = route.params.povMessageId;
  const replyEnabled = route.params.replyEnabled;
  const chatroomId = route.params.chatroomId;
  const { data: profilePicture } = useUserDetailsQuery({
    select: (data) => data.userMedia[0],
    notifyOnChangeProps: ['data'],
  });

  useEffect(() => {
    if (initialIndex >= 0 && memes[0].cardType === 'compatible_tags') {
      scrollToIndex(initialIndex + 1);
    } else {
      scrollToIndex(initialIndex);
    }
  }, [initialIndex, memes]);

  const progressValue = useSharedValue<number>(0);
  const ref = useRef<ICarouselInstance>(null);
  // const snapToNext = () => {
  //   if (ref.current) {
  //     ref.current.scrollTo({ animated: true, count: 1 });
  //   }
  // };

  const dispatchReply = useReplyDetailsDispatcher();

  const scrollToIndex = (index) => {
    ref.current?.scrollTo({ index, animated: true, count: 0 });
  };

  const [play, setPlay] = useState(true);
  const onLongPress = (
    event: HandlerStateChangeEvent<LongPressGestureHandlerEventPayload>
  ) => {
    if (event.nativeEvent.state === State.ACTIVE) {
      setPlay(false);
    } else if (event.nativeEvent.state === State.END) {
      setPlay(true);
    }
  };
  const { data: isMuted } = useVideoPlayQuery({
    select: (data) => data.isMuted,
  });
  const handleTap = (event) => {
    const screenWidth = Dimensions.get('window').width;
    const tapLocation = event.nativeEvent.locationX;
    const halfScreenWidth = screenWidth / 2;

    if (tapLocation <= halfScreenWidth) {
      // Perform action for left side
      if (currentIndex > 0) scrollToIndex(currentIndex - 1);
    } else {
      if (currentIndex < memes.length - 1) scrollToIndex(currentIndex + 1);
      // Perform action for right side
    }
  };
  const wordsToHighlightInPov = ['bookmarked', 'related', 'liked', 'shared'];
  const renderItem = ({ item, index }) => {
    const isVideo = item.contentType === 'video';
    if (index === 0 && version === 2) {
      return (
        <Pressable
          style={{
            flex: 1,
          }}
          onPress={(event) => handleTap(event)}
        >
          <View
            style={{
              flex: 1,
              alignContent: 'center',
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <FastImage
              source={require('@images/match-recommendation-screen/humor-comp-gradient.webp')}
              style={{
                height: 40,
                width: 260,
                marginBottom: 20,
              }}
            />
            <View
              style={{
                flexDirection: 'row',
                alignContent: 'center',
                alignItems: 'center',
              }}
            >
              <FastImage
                source={{ uri: profilePicture?.photoUrl }}
                style={{
                  borderRadius: 20,
                  height: 40,
                  width: 40,
                  borderWidth: 2,
                  borderColor: colors.common.black,
                }}
              />
              <FastImage
                source={{ uri: matchProfilePhoto }}
                style={{
                  borderRadius: 20,
                  height: 40,
                  width: 40,
                  borderWidth: 2,
                  right: 12,
                  borderColor: colors.common.black,
                }}
              />
              <StyledText
                variant="h1-pro"
                style={{
                  color: colors.common.white,
                }}
              >
                {humorMatchPercentage} %
              </StyledText>
            </View>
            <View
              style={{
                marginVertical: 40,
              }}
            >
              <HeartDivider />
            </View>
            <View>
              <CompatibleCategories cardDetails={item?.cardDetails || {}} />
            </View>
          </View>
        </Pressable>
      );
    }
    return (
      <LongPressGestureHandler
        minDurationMs={200}
        onActivated={onLongPress}
        onBegan={onLongPress}
        onHandlerStateChange={onLongPress}
      >
        <Pressable
          style={{
            flex: 1,
          }}
          onPress={(event) => handleTap(event)}
        >
          <View
            style={{
              flex: 1,
              overflow: 'hidden',
              borderRadius: 16,
              alignContent: 'center',

              justifyContent: 'center',
            }}
          >
            <View
              style={{
                position: 'absolute',
                left: 20,
                right: 20,
                bottom:
                  (item.cardType === 'schmooze_predicts' &&
                  item.cardDetails.schmoozePredicts?.prompt
                    ? 150
                    : item.cardType === 'common_insights' &&
                      item.cardDetails.commonInsights?.prompt) || item.prompt
                    ? 150
                    : 40,
                top: 90,
                overflow: 'hidden',
                borderRadius: 16,
              }}
            >
              <Blurhash blurhash={item.contentBlurhash} style={{ flex: 1 }} />
            </View>
            <Show
              when={isVideo}
              fallback={
                <FastImage
                  resizeMode="contain"
                  source={{
                    uri: item.contentUrl,
                  }}
                  style={{
                    flex: 1,

                    marginTop: 60,
                    borderRadius: 12,
                    marginBottom: 40,
                    marginHorizontal: 20,
                  }}
                />
              }
            >
              <VideoContent
                isLooping
                isMuted={isMuted}
                resizeMode={ResizeMode.CONTAIN}
                shouldPlay={index === currentIndex && play}
                source={{ uri: convertToProxy(item.contentUrl) }}
                style={{
                  flex: 1,

                  marginTop: 90,
                  borderRadius: 12,
                  marginBottom: 70,
                  marginHorizontal: 20,
                }}
              />
            </Show>
            <Show when={isVideo}>
              <Pressable
                style={{
                  position: 'absolute',
                  top: 110,
                  right: 40,
                  height: 32,
                  borderRadius: 16,
                  width: 32,
                  backgroundColor:
                    colors.common.black + convertBase100ToHex(44),
                  alignContent: 'center',
                  justifyContent: 'center',
                  alignItems: 'center',
                  paddingLeft: play ? 0 : 2,
                }}
                onPress={() => {
                  setPlay((isplaying) => {
                    return !isplaying;
                  });
                }}
              >
                {play ? (
                  <PauseIcon />
                ) : (
                  <PlayIcon
                    color={colors.common.white}
                    fillColor={colors.common.white}
                  />
                )}
              </Pressable>
            </Show>
            <Show when={replyEnabled}>
              <Pressable
                style={{
                  flexDirection: 'row',
                  gap: 8,
                  position: 'absolute',
                  bottom:
                    (item.cardType === 'schmooze_predicts' &&
                    item.cardDetails.schmoozePredicts?.prompt
                      ? 162
                      : item.cardType === 'common_insights' &&
                        item.cardDetails.commonInsights?.prompt) || item.prompt
                      ? 162
                      : 60,
                  alignSelf: 'center',
                  padding: 8,
                  borderRadius: 16,
                  backgroundColor:
                    colors.common.black + convertBase100ToHex(44),
                }}
                onPress={() => {
                  AnalyticsManager.logEvent({
                    eventName: 'POV V2 opened',
                    eventType: EventEnum.ChatroomPOVV2Expanded,
                    properties: {
                      chatroom_id: chatroomId,
                      post_id: item.postId ?? '',
                    },
                  });
                  dispatchReply({
                    message: {
                      type: 'povReply',
                      content: 'Schmooze predicts',
                      createdAt: Date.now(),
                      isDeleted: false,
                      messageId: '',
                      meta: {
                        memeIndex: index - 1,
                        povMessageId: povMessageId,
                        contentUrl: item.thumbnailUrl,
                        predictionText:
                          item.cardType === 'schmooze_predicts'
                            ? item.cardDetails.schmoozePredicts?.prompt
                            : item.cardDetails.commonInsights?.prompt,
                      },
                      reactions: [],
                      senderId: 0,
                      sendStatus: 'sending',
                      updatedAt: Date.now(),
                    },
                    senderName: 'Schmooze',
                    type: 'setReply',
                  });
                  navigation.goBack();
                }}
              >
                <ReplyIcon color={colors.common.white} />
                <StyledText
                  style={{
                    color: colors.common.white,
                  }}
                >
                  Reply
                </StyledText>
              </Pressable>
            </Show>
            {item.cardType === 'compatible_tags' ||
            (!item.cardDetails.schmoozePredicts?.prompt &&
              !item.cardDetails.commonInsights?.prompt &&
              !item.prompt) ? null : (
              <LinearGradient
                colors={gradients.extraDarkBlue}
                end={{ y: 1, x: 0.5 }}
                start={{ x: 0.5, y: 0 }}
                style={{
                  height: 120,
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                {item.cardType === null ? (
                  <View style={styles.innerInsights}>
                    <FastImage
                      source={{ uri: matchProfilePhoto }}
                      style={styles.profilePicture}
                    />
                    <ColoredText
                      highLightWords={wordsToHighlightInPov}
                      text={item.prompt ?? ''}
                    />
                    <FastImage
                      source={{ uri: profilePicture?.photoUrl }}
                      style={styles.profilePicture}
                    />
                  </View>
                ) : item.cardType === 'schmooze_predicts' ? (
                  <>
                    <StyledText
                      variant="b2-m"
                      style={{
                        color: colors.typography.blueDisabled,
                      }}
                    >
                      {item.cardDetails.schmoozePredicts?.promptHeader ??
                        'Schmooze Predicts'}
                    </StyledText>
                    <StyledText
                      variant="b2-m"
                      style={{
                        color: colors.common.white,
                        textAlign: 'center',
                        paddingHorizontal: 20,
                        marginTop: 4,
                      }}
                    >
                      {item.cardDetails.schmoozePredicts?.prompt}
                    </StyledText>
                  </>
                ) : (
                  <View style={styles.innerInsights}>
                    <FastImage
                      source={{ uri: matchProfilePhoto }}
                      style={styles.profilePicture}
                    />
                    <ColoredText
                      highLightWords={wordsToHighlightInPov}
                      text={item.cardDetails.commonInsights?.prompt ?? ''}
                    />
                    <FastImage
                      source={{ uri: profilePicture?.photoUrl }}
                      style={styles.profilePicture}
                    />
                  </View>
                )}
              </LinearGradient>
            )}
          </View>
        </Pressable>
      </LongPressGestureHandler>
    );
  };
  return (
    <ScreenFrame>
      <View style={styles.wrapper}>
        <FastImage
          source={require('@images/match-recommendation-screen/pov-animation-bg.webp')}
          style={styles.background}
        />

        <Carousel
          ref={ref}
          pagingEnabled
          data={memes}
          loop={false}
          renderItem={renderItem}
          vertical={false}
          width={screenWidth}
          panGestureHandlerProps={{
            activeOffsetX: [-10, 10],
          }}
          onProgressChange={(_, absoluteProgress) => {
            progressValue.value = absoluteProgress;
            if (
              ref.current &&
              (absoluteProgress > 0.5 || ref.current?.getCurrentIndex() === 0)
            ) {
              setCurrentIndex(ref.current.getCurrentIndex());
            }
          }}
        />

        <View
          style={{
            flexDirection: 'row',
            position: 'absolute',
            top: dimensions[10],
            gap: 8,
            marginHorizontal: 20,
          }}
        >
          <TopNavIconButton
            icon={
              <CrossIcon color={colors.common.white} size={dimensions[6]} />
            }
            onPress={() => {
              navigation.goBack();
            }}
          />
          <View style={styles.paginationContainer}>
            {memes.map((i, index) => {
              return (
                <Pagination
                  key={i.postId}
                  animValue={progressValue}
                  index={index}
                  length={memes.length}
                />
              );
            })}
          </View>
        </View>
      </View>
    </ScreenFrame>
  );
};

const styles = StyleSheet.create({
  background: {
    ...StyleSheet.absoluteFillObject,
  },
  innerInsights: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 20,
    width: '100%',
  },
  paginationContainer: {
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  profilePicture: { borderRadius: 8, height: 44, width: 44 },

  wrapper: {
    flex: 1,
    justifyContent: 'center',
  },
});
export default POVFullScreen;
