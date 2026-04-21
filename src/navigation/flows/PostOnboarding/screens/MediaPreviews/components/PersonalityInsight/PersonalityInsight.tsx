import * as Haptics from 'expo-haptics';

import { Animated, Dimensions, Platform, View } from 'react-native';
import { CardProps, Props } from './types';
import { HighlightedText, Show, StyledText } from '@components';
import { useCallback, useEffect, useRef, useState } from 'react';

import FastImage from '@d11/react-native-fast-image';
import { FlatList } from 'react-native-gesture-handler';
import Footer from '../Footer';
import Header from '../Header';
import { LinearGradient } from 'expo-linear-gradient';
import { MemeInsight } from '@api/v2/meme-insights/types';
import { colors } from '@foundation';
import { convertBase100ToHex } from '@utils';
import styles from './styles';

const { width } = Dimensions.get('window');
const itemWidth = width - 40;
const gap = 12;
const FIXED_HEIGHT = 100;

const PersonalityInsight = ({
  insights = [],
  index,
  onTapClose,
  showCompliment,
  onTapCompliment,
  showSendMessage,
  onTapSendReply,
}: Props) => {
  const flatlistRef = useRef<FlatList>(null);
  const firstTimeRef = useRef(true);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const viewabilityConfig = useRef({
    minimumViewTime: 100,
    itemVisiblePercentThreshold: 70,
  }).current;

  const onViewableItemsChanged = useCallback(({ viewableItems }) => {
    if (!viewableItems.length) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedIndex(viewableItems[0].index);
  }, []);

  useEffect(() => {
    let timeout: NodeJS.Timeout;
    if (index > 0) {
      timeout = setTimeout(() => {
        flatlistRef.current?.scrollToOffset({
          animated: true,
          offset: (itemWidth + gap) * index,
        });
      }, 1000);
    }
    return () => {
      clearTimeout(timeout);
    };
  }, [index]);

  useEffect(() => {
    if (insights.length > 0 && firstTimeRef.current) {
      firstTimeRef.current = false;
    }
  }, [insights]);

  const renderTile = ({ item }: { item: MemeInsight }) => (
    <InsightCard insight={item} />
  );

  const onTapBackward = () => {
    flatlistRef.current?.scrollToOffset({
      animated: true,
      offset: (itemWidth + gap) * (selectedIndex - 1),
    });
  };

  const onTapForward = () => {
    flatlistRef.current?.scrollToOffset({
      animated: true,
      offset: (itemWidth + gap) * (selectedIndex + 1),
    });
  };

  const onClickcompliment = () => {
    onTapCompliment(selectedIndex);
  };
  return (
    <View style={styles.wrap}>
      <Header
        title={`${selectedIndex + 1}/${insights.length} personality`}
        onTapClose={onTapClose}
      />
      <Animated.FlatList
        ref={flatlistRef}
        disableIntervalMomentum // to scroll items one by one [VIMP]
        horizontal
        pagingEnabled
        bounces={false}
        contentContainerStyle={styles.scrollView}
        data={insights}
        decelerationRate={Platform.OS === 'ios' ? 0 : 'fast'}
        keyboardShouldPersistTaps="handled"
        renderItem={renderTile}
        scrollEnabled={insights.length > 1}
        scrollEventThrottle={16}
        showsHorizontalScrollIndicator={false}
        snapToInterval={itemWidth + gap}
        viewabilityConfig={viewabilityConfig}
        onViewableItemsChanged={onViewableItemsChanged}
      />
      <Footer
        currentIndex={selectedIndex}
        showCompliment={showCompliment}
        showSendMessage={showSendMessage}
        totalItem={insights.length}
        onTapBackward={onTapBackward}
        onTapCompliment={onClickcompliment}
        onTapForward={onTapForward}
        onTapSendReply={() => onTapSendReply?.(selectedIndex)}
      />
    </View>
  );
};

export default PersonalityInsight;

const InsightCard = ({ insight }: CardProps) => {
  const AnimatedFastImage = Animated.createAnimatedComponent(FastImage);
  const [imageWidth, setImageWidth] = useState(0);
  const onImageLoad = (event) => {
    const { width, height } = event.nativeEvent;
    const calculatedWidth = (width / height) * FIXED_HEIGHT;
    setImageWidth(calculatedWidth);
  };

  return (
    <View style={[styles.item, { width: itemWidth }]}>
      <View style={styles.wrapper}>
        <LinearGradient colors={insight.gradient} style={styles.card}>
          <FastImage source={{ uri: insight.pattern }} style={styles.bgImage} />
          <View style={styles.infoWrap}>
            <AnimatedFastImage
              resizeMode="contain"
              source={{ uri: insight.graphic, cache: 'immutable' }}
              style={{
                width: imageWidth,
                height: FIXED_HEIGHT,
              }}
              onLoad={onImageLoad}
            />
            <HighlightedText
              backgroundColor={colors.common.black + convertBase100ToHex(80)}
              color={colors.background.tidalGreen}
              colorVariant={'b2-m'}
              coloredWords={insight.highlightWords}
              normalColor={colors.common.white}
              text={insight.insightText}
              variant={'b2-m'}
            />
          </View>
          {insight.source === 'matchmaker' ? (
            <View style={{ flexDirection: 'row', gap: 4 }}>
              <FastImage
                resizeMode="contain"
                source={require('@images/chat-screen/dating-coach.webp')}
                style={{ height: 14, aspectRatio: 1 }}
              />
              <StyledText style={styles.suggestionText} variant="c1-i">
                Created by riya, designed just for you!
              </StyledText>
            </View>
          ) : (
            <StyledText style={styles.suggestionTextWrap}>
              <StyledText style={styles.bullet} variant="c1">
                ✦
              </StyledText>{' '}
              <StyledText style={styles.suggestionText} variant="c1-i">
                Created by Schmooze, designed JUST for you!
              </StyledText>
            </StyledText>
          )}
          <Show when={insight.isMothersDayInsight ?? false}>
            <View style={styles.motherDayTagWrap}>
              <StyledText style={styles.motherDayTagText} variant="c2-i">
                #MothersDaySpecial
              </StyledText>
            </View>
          </Show>
        </LinearGradient>
      </View>
    </View>
  );
};
