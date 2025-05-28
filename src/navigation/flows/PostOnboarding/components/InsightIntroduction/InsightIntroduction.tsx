import { CrossIcon, HighlightedText, Show, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import FastImage from 'react-native-fast-image';
import AnimatedLottieView from 'lottie-react-native';
import { Animated, Platform, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { InsightsIcon } from '../../screens/Home/components';
import styles from './styles';
import { LinearGradient } from 'expo-linear-gradient';
import { useMemo, useState } from 'react';
import { convertBase100ToHex } from '@utils';
import { usePaginatedMemeInsightsQuery } from '@hooks';

const FIXED_HEIGHT = 60;

const InsightIntroduction = ({
  onPressInsightTab,
  onClose,
}: {
  onClose?: () => void;
  onPressInsightTab?: () => void;
}) => {
  const { bottom } = useSafeAreaInsets();
  const { data: insights } = usePaginatedMemeInsightsQuery({
    insights_type: 'ALL',
    enabled: true,
  });
  const insight = useMemo(() => {
    const allInsights =
      insights?.pages?.flatMap((page) => page.insights.all) ?? [];
    return allInsights.length > 0 ? allInsights[1] : null;
  }, [insights]);
  const AnimatedFastImage = Animated.createAnimatedComponent(FastImage);
  const [imageWidth, setImageWidth] = useState(0);
  const onImageLoad = (event) => {
    const { width, height } = event.nativeEvent;
    const calculatedWidth = (width / height) * FIXED_HEIGHT;
    setImageWidth(calculatedWidth);
  };

  if (!insight) return;

  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.backgroundWrapper} onPress={onClose} />
      <Pressable style={styles.innerWrapper} onPress={onPressInsightTab}>
        <View style={styles.titleWrap}>
          <StyledText style={styles.title} variant="b2-m">
            You can find your personality here!
          </StyledText>
          <Pressable onPress={onClose}>
            <CrossIcon color={colors.typography.onyx} size={16} />
          </Pressable>
        </View>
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
          <StyledText style={styles.suggestionTextWrap}>
            <StyledText style={styles.bullet} variant="c1">
              ✦
            </StyledText>{' '}
            <StyledText style={styles.suggestionText} variant="c1-i">
              Created by Schmooze, designed JUST for you!
            </StyledText>
          </StyledText>
          <Show when={insight.isMothersDayInsight ?? false}>
            <View style={styles.motherDayTagWrap}>
              <StyledText style={styles.motherDayTagText} variant="c2-i">
                #MothersDaySpecial
              </StyledText>
            </View>
          </Show>
        </LinearGradient>
      </Pressable>
      <AnimatedLottieView
        autoPlay
        cacheComposition={false}
        source={require('@lottie/common/pulse-wave.json')}
        style={styles.lottie}
      />
      <FastImage
        source={require('@images/interventions/tooltip.webp')}
        style={styles.tooltip}
      />
      <Pressable
        style={[
          styles.insightIcon,
          {
            bottom: Math.max(
              0,
              Math.max(
                bottom,
                Platform.select({
                  android: 26,
                  ios: dimensions[8],
                  default: 26,
                })
              ) - 4
            ),
          },
        ]}
        onPress={onPressInsightTab}
      >
        <InsightsIcon />
      </Pressable>
    </View>
  );
};

export default InsightIntroduction;
