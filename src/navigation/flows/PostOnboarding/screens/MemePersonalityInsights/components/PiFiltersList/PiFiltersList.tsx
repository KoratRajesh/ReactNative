import { Animated, Dimensions, View } from 'react-native';
import styles from './styles';
import { Props } from './types';
import ShareWithFriendsButton from '../ShareWithFriendsButton';
import PersonalityInsightsMainCard from '../PersonalityInsightsMainCard';
import { useEffect, useRef, useState } from 'react';
import { QuestionIcon, Show, StyledText } from '@components';
import FastImage from 'react-native-fast-image';
import UserPhotoNAppLogoRow from '../UserPhotoNAppLogoRow';
import { dimensions } from '@foundation';
import EmptyPiFilterListView from '../EmptyPiFilterListView';

const { height } = Dimensions.get('window');
const CARD_HEIGHT = height * 0.55;
const SPACING = 10;

const PiFiltersList = ({
  onTapShareWithFriends,
  onTapShareFeedback,
  showEmptyView,
}: Props) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const cards = Array.from({ length: 10 }, (_, i) => `Card ${i + 1}`);
  const [showFirstCardInfo, setShowFirstCardInfo] = useState(true);
  const scrollY = useRef(new Animated.Value(0)).current;
  const [showShareButton, setShowShareButton] = useState(false);

  useEffect(() => {
    const listener = scrollY.addListener(({ value }) => {
      const index = Math.round(value / (CARD_HEIGHT + SPACING));
      setActiveIndex(index);
      setShowShareButton(false);
    });
    return () => scrollY.removeListener(listener);
  }, [scrollY]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setShowShareButton(true);
    }, 300); // Small delay to show after scroll stops

    return () => clearTimeout(timeout);
  }, [activeIndex]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setShowFirstCardInfo(false);
    }, 5000);
    return () => {
      clearTimeout(timeout);
    };
  }, []);

  const renderItem = ({ index }) => {
    // const isLast = index === l2Reasons.length - 1;
    const inputRange = [
      (index - 1) * (CARD_HEIGHT + SPACING),
      index * (CARD_HEIGHT + SPACING),
      (index + 1) * (CARD_HEIGHT + SPACING),
    ];
    const scale = scrollY.interpolate({
      inputRange,
      outputRange: [0.92, 1, 0.92],
      extrapolate: 'clamp',
    });
    const opacity = scrollY.interpolate({
      inputRange,
      outputRange: [0.3, 1, 0.3],
      extrapolate: 'clamp',
    });

    return (
      <Animated.View
        style={{
          height: CARD_HEIGHT,
          marginVertical: SPACING / 2,
          transform: [{ scale }],
          opacity,
        }}
      >
        <View style={styles.cardsWrap}>
          <Show when={index === 0 && showFirstCardInfo}>
            <>
              <View style={styles.insideWrapper}>
                <FastImage
                  resizeMode="contain"
                  source={require('@images/meme-personality-insights/pi_title.webp')}
                  style={styles.titleImage}
                />
                <UserPhotoNAppLogoRow size={32} />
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
          </Show>
          <PersonalityInsightsMainCard />
          {/* <Show fallback={} when={}>
          <EmptyPersonalityInsightsView onTapShareFeedback={onTapShareFeedback} />
        </Show> */}
          <Show when={showShareButton}>
            <View style={styles.shareButton}>
              <ShareWithFriendsButton onTapShare={onTapShareWithFriends} />
            </View>
          </Show>
        </View>
      </Animated.View>
    );
  };

  return (
    <Show
      when={!showEmptyView}
      fallback={
        <EmptyPiFilterListView onTapShareFeedback={onTapShareFeedback} />
      }
    >
      <View style={styles.wrapper}>
        <Animated.FlatList
          data={cards}
          decelerationRate="fast"
          keyExtractor={(item, index) => index.toString()}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
          snapToInterval={CARD_HEIGHT + SPACING}
          ListFooterComponent={
            <View style={styles.shareButton}>
              <ShareWithFriendsButton onTapShare={onTapShareWithFriends} />
            </View>
          }
          contentContainerStyle={{
            paddingTop: height * 0.225,
            paddingBottom: height * 0.225,
          }}
          onMomentumScrollEnd={() => setShowShareButton(true)}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { y: scrollY } } }],
            { useNativeDriver: true }
          )}
        />
        {/* Share Button Positioned Below Active Card */}
        {/* {showShareButton ? (
          <Animated.View
            style={[
              styles.shareButton,
              { top: height / 2 + CARD_HEIGHT / 2 + 20 },
            ]}
          >
            <ShareWithFriendsButton onTapShare={onTapShareWithFriends} />
          </Animated.View>
        ) : null} */}
      </View>
    </Show>
  );
};

export default PiFiltersList;
