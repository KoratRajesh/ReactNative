import { Animated, View } from 'react-native';
import { HighlightedText } from '@components';
import { colors } from '@foundation';
import { useState } from 'react';
import FastImage from 'react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Props } from './types';
import { convertBase100ToHex } from '@utils';
import styles from './styles';

const FIXED_HEIGHT = 48;
const PersonalityInsightMsgCard = ({
  gradient = [],
  graphic = '',
  highlightWords = [],
  id,
  insightText = '',
  pattern = '',
}: Props) => {
  const AnimatedFastImage = Animated.createAnimatedComponent(FastImage);
  const [imageWidth, setImageWidth] = useState(0);
  const onImageLoad = (event) => {
    const { width, height } = event.nativeEvent;
    const calculatedWidth = (width / height) * FIXED_HEIGHT;
    setImageWidth(calculatedWidth);
  };

  if (!id) return <View />;
  return (
    <View style={styles.wrapper}>
      <LinearGradient colors={gradient} style={styles.card}>
        <FastImage source={{ uri: pattern }} style={styles.bgImage} />
        <View style={styles.infoWrap}>
          <AnimatedFastImage
            resizeMode="contain"
            source={{ uri: graphic }}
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
            coloredWords={highlightWords}
            normalColor={colors.common.white}
            text={insightText}
            variant={'c2-m'}
          />
        </View>
      </LinearGradient>
    </View>
  );
};

export default PersonalityInsightMsgCard;
