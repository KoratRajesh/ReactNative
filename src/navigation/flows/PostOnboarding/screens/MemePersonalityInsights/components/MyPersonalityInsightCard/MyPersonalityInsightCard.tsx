import { Animated, View } from 'react-native';
import { HighlightedText, Show, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { useState } from 'react';
import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Props } from './types';
import { convertBase100ToHex } from '@utils';
import styles from './styles';

const FIXED_HEIGHT = 72;
const FIXED_HEIGHT_COM = 60;
const MyPersonalityInsightCard = ({
  insight,
  isForCompliment = false,
}: Props) => {
  const AnimatedFastImage = Animated.createAnimatedComponent(FastImage);
  const [imageWidth, setImageWidth] = useState(0);
  const onImageLoad = (event) => {
    const { width, height } = event.nativeEvent;
    const calculatedWidth =
      (width / height) * (isForCompliment ? FIXED_HEIGHT_COM : FIXED_HEIGHT);
    setImageWidth(calculatedWidth);
  };

  return (
    <View style={styles.wrapper}>
      <LinearGradient
        colors={insight.gradient}
        style={[
          styles.card,
          isForCompliment && { paddingHorizontal: dimensions[3] },
        ]}
      >
        <FastImage source={{ uri: insight.pattern }} style={styles.bgImage} />
        <View style={styles.infoWrap}>
          <AnimatedFastImage
            resizeMode="contain"
            source={{ uri: insight.graphic, cache: 'immutable' }}
            style={{
              width: imageWidth,
              height: isForCompliment ? FIXED_HEIGHT_COM : FIXED_HEIGHT,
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
  );
};

export default MyPersonalityInsightCard;
