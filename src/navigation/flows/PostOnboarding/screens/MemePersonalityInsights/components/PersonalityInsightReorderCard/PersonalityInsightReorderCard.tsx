import { Animated, View } from 'react-native';
import { HighlightedText, Show, StyledText } from '@components';
import { colors, GTMaruFont } from '@foundation';
import { useState } from 'react';
import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Props } from './types';
import { convertBase100ToHex } from '@utils';
import styles from './styles';

const FIXED_HEIGHT = 48;
const PersonalityInsightReorderCard = ({ insight }: Props) => {
  const AnimatedFastImage = Animated.createAnimatedComponent(FastImage);
  const [imageWidth, setImageWidth] = useState(0);
  const onImageLoad = (event) => {
    const { width, height } = event.nativeEvent;
    const calculatedWidth = (width / height) * FIXED_HEIGHT;
    setImageWidth(calculatedWidth);
  };

  return (
    <View style={styles.wrapper}>
      <LinearGradient colors={insight.gradient} style={styles.card}>
        <FastImage
          source={{ uri: insight.pattern, cache: 'immutable' }}
          style={styles.bgImage}
        />
        <View style={styles.infoWrap}>
          <AnimatedFastImage
            resizeMode="contain"
            source={{ uri: insight.graphic, cache: 'immutable' }}
            style={[
              styles.graphics,
              {
                width: imageWidth,
              },
            ]}
            onLoad={onImageLoad}
          />
          <HighlightedText
            backgroundColor={colors.common.black + convertBase100ToHex(80)}
            color={colors.background.tidalGreen}
            colorVariant={'c2-m'}
            coloredWords={insight.highlightWords}
            normalColor={colors.common.white}
            text={insight.insightText}
            variant={'c2-m'}
            style={{
              fontSize: 10,
              fontFamily: GTMaruFont.Medium,
              letterSpacing: 0,
              lineHeight: 12,
            }}
          />
          <Show when={insight.isMothersDayInsight ?? false}>
            <View style={styles.motherDayTagWrap}>
              <StyledText style={styles.motherDayTagText} variant="c2-m">
                #MothersDaySpecial
              </StyledText>
            </View>
          </Show>
        </View>
      </LinearGradient>
    </View>
  );
};

export default PersonalityInsightReorderCard;
