import { Animated, Dimensions, FlatList, Platform, View } from 'react-native';
import styles from './styles';
import { Props } from './types';
import ShareWithFriendsButton from '../ShareWithFriendsButton';
import PersonalityInsightsMainCard from '../PersonalityInsightsMainCard';
import { useEffect, useRef, useState } from 'react';
import { QuestionIcon, Show, StyledText } from '@components';
import { dimensions } from '@foundation';
import EmptyPiFilterListView from '../EmptyPiFilterListView';
import FastImage from 'react-native-fast-image';
import UserPhotoNAppLogoRow from '../UserPhotoNAppLogoRow';

const { height } = Dimensions.get('window');

const PiFiltersList = ({
  onTapShareWithFriends,
  onTapShareFeedback,
  showEmptyView,
  tabTitle,
}: Props) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const cards = Array.from({ length: 10 }, (_, i) => `Card ${i + 1}`);
  const scrollY = useRef(new Animated.Value(0)).current;
  const [showShareButton, setShowShareButton] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const [cardHeights, setCardHeights] = useState<number[]>([]);
  const flatListRef = useRef<FlatList>(null);
  const autoScrollRef = useRef(true);

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (activeIndex === 0 && autoScrollRef.current) {
        autoScrollRef.current = false;
        setActiveIndex(1);
        flatListRef.current?.scrollToOffset({
          offset: cardHeights[0] || 200,
          animated: true,
        });
      }
    }, 2000);
    return () => {
      clearTimeout(timeout);
    };
  }, [activeIndex, cardHeights]);

  const handleCardLayout = (
    event: { nativeEvent: { layout: { height: number } } },
    index: number
  ) => {
    const { height } = event.nativeEvent.layout;
    setCardHeights((prevHeights) => {
      const updatedHeights = [...prevHeights];
      updatedHeights[index] = height;
      return updatedHeights;
    });
  };

  useEffect(() => {
    let scrollTimeout: NodeJS.Timeout;
    const listener = scrollY.addListener(() => {
      setShowShareButton(false);
      if (scrollTimeout) {
        clearTimeout(scrollTimeout);
      }
      scrollTimeout = setTimeout(() => {
        setShowShareButton(true);
      }, 100);
    });
    return () => {
      scrollY.removeListener(listener);
      if (scrollTimeout) {
        clearTimeout(scrollTimeout);
      }
    };
  }, [scrollY]);

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: showShareButton ? 1 : 0,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, [fadeAnim, showShareButton]);

  const renderItem = ({ index }) => {
    const cardHeight = cardHeights[index] || 200;
    const inputRange = [
      (index - 1) * cardHeight,
      index * cardHeight,
      (index + 1) * cardHeight,
    ];
    console.log('=====> renderItem');
    const scale =
      activeIndex === 0
        ? 1
        : scrollY.interpolate({
            inputRange,
            outputRange: [0.9, 1, 0.9],
            extrapolate: 'clamp',
          });
    const opacity =
      activeIndex === 0
        ? 1
        : scrollY.interpolate({
            inputRange,
            outputRange: [0.22, 1, 0.22],
            extrapolate: 'clamp',
          });
    return (
      <Animated.View
        style={{
          transform: [{ scale }],
          opacity,
        }}
        onLayout={(event) => handleCardLayout(event, index)}
      >
        <Show
          when={index !== 0}
          fallback={
            <>
              <View style={styles.insideWrapper}>
                <FastImage
                  resizeMode="contain"
                  source={require('@images/meme-personality-insights/pi_title.webp')}
                  style={styles.titleImage}
                />
                <UserPhotoNAppLogoRow size={44} />
              </View>
              <View style={styles.allInsiteWrap}>
                <View style={styles.allInsiteTitle}>
                  <StyledText style={styles.headerTitleText} variant="h4">
                    All insights
                  </StyledText>
                  <QuestionIcon size={dimensions[4]} />
                </View>
                <StyledText style={styles.headerInfoText} variant="b2">
                  Here’s what Schmooze learned about you from your meme swipes
                  ✨
                </StyledText>
              </View>
            </>
          }
        >
          <Show
            when={index + 1 !== cards.length}
            fallback={
              <EmptyPiFilterListView onTapShareFeedback={onTapShareFeedback} />
            }
          >
            <View style={styles.cardsWrap}>
              <PersonalityInsightsMainCard
                isForAddProfile={tabTitle === 'Added to profile'}
              />
            </View>
          </Show>
        </Show>
      </Animated.View>
    );
  };

  const offsets = cardHeights.reduce((acc, height, index) => {
    const previousOffset = acc[index - 1] || 0;
    acc.push(previousOffset + height);
    return acc;
  }, [] as number[]);

  return (
    <Show
      when={!showEmptyView}
      fallback={
        <EmptyPiFilterListView onTapShareFeedback={onTapShareFeedback} />
      }
    >
      <View style={styles.wrapper}>
        <Animated.FlatList
          ref={flatListRef}
          disableIntervalMomentum
          pagingEnabled
          data={cards}
          decelerationRate={Platform.OS === 'ios' ? 0 : 'fast'}
          keyExtractor={(item, index) => index.toString()}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
          snapToAlignment="center"
          snapToOffsets={offsets.length === cards.length ? offsets : undefined}
          contentContainerStyle={{
            paddingTop: activeIndex === 0 ? 0 : height * 0.225,
            paddingBottom:
              activeIndex + 1 === cards.length || activeIndex === 0
                ? 0
                : height * 0.225,
          }}
          onMomentumScrollEnd={(event) => {
            const offsetY = event.nativeEvent.contentOffset.y;
            const closestIndex = offsets.reduce(
              (prevIndex, currentOffset, index) => {
                return Math.abs(currentOffset - offsetY) <
                  Math.abs(offsets[prevIndex] - offsetY)
                  ? index
                  : prevIndex;
              },
              0
            );
            flatListRef.current?.scrollToOffset({
              offset: offsets[closestIndex],
              animated: true,
            });
            setActiveIndex(closestIndex);
          }}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { y: scrollY } } }],
            { useNativeDriver: true }
          )}
        />
        {showShareButton ? (
          <Animated.View
            style={[
              styles.shareButton,
              { bottom: dimensions[10], opacity: fadeAnim },
            ]}
          >
            <ShareWithFriendsButton onTapShare={onTapShareWithFriends} />
          </Animated.View>
        ) : null}
      </View>
    </Show>
  );
};

export default PiFiltersList;

// scrollEventThrottle={16}
// bounces={false}
// snapToOffsets={cardHeights.map((height, i) => i * height)}
// keyboardShouldPersistTaps="handled"
// onMomentumScrollEnd={() => setShowShareButton(true)}
