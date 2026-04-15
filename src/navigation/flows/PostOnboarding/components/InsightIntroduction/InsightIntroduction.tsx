import { Pressable, View } from 'react-native';
import { CrossIcon, HighlightedText, Show, StyledText } from '@components';
import Animated from 'react-native-reanimated';
import FastImage from '@d11/react-native-fast-image';
import { InsightsIcon } from '../../screens/Home/components';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '@foundation';
import { convertBase100ToHex } from '@utils';
import styles from './styles';
import { usePaginatedMemeInsightsQuery } from '@hooks';
import { useState } from 'react';

const FIXED_HEIGHT = 60;

const InsightIntroduction = ({
  onPressInsightTab,
  onClose,
}: {
  onClose?: () => void;
  onPressInsightTab?: () => void;
}) => {
  const { data: insights } = usePaginatedMemeInsightsQuery({
    insights_type: 'ALL',
    enabled: true,
  });
  const allInsights =
    insights?.pages?.flatMap((page) => page.insights.all) ?? [];
  const AnimatedFastImage = Animated.createAnimatedComponent(FastImage);
  const [imageWidth, setImageWidth] = useState(0);
  const onImageLoad = (event) => {
    const { width, height } = event.nativeEvent;
    const calculatedWidth = (width / height) * FIXED_HEIGHT;
    setImageWidth(calculatedWidth);
  };

  if (allInsights.length === 0) return null;

  const insightInfo = () => {
    return (
      <Pressable style={styles.innerWrapper} onPress={onPressInsightTab}>
        <View style={styles.titleWrap}>
          <StyledText style={styles.title} variant="b2-m">
            You can find your personality here!
          </StyledText>
          <Pressable onPress={onClose}>
            <CrossIcon color={colors.typography.onyx} size={16} />
          </Pressable>
        </View>
        <LinearGradient colors={allInsights[0].gradient} style={styles.card}>
          <FastImage
            source={{ uri: allInsights[0].pattern }}
            style={styles.bgImage}
          />
          <View style={styles.infoWrap}>
            <AnimatedFastImage
              resizeMode="contain"
              source={{ uri: allInsights[0].graphic, cache: 'immutable' }}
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
              coloredWords={allInsights[0].highlightWords}
              normalColor={colors.common.white}
              text={allInsights[0].insightText}
              variant={'b2-m'}
            />
          </View>
          {allInsights[0].source === 'matchmaker' ? (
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
          <Show when={allInsights[0].isMothersDayInsight ?? false}>
            <View style={styles.motherDayTagWrap}>
              <StyledText style={styles.motherDayTagText} variant="c2-i">
                #MothersDaySpecial
              </StyledText>
            </View>
          </Show>
        </LinearGradient>
      </Pressable>
    );
  };

  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.backgroundWrapper} onPress={onClose} />
      <View style={styles.innerWrap}>
        {insightInfo()}
        <FastImage
          source={require('@images/interventions/tooltip.webp')}
          style={styles.tooltip}
        />
        <Pressable style={styles.insightIcon} onPress={onPressInsightTab}>
          <InsightsIcon isActive={false} />
        </Pressable>
      </View>
    </View>
  );
};

export default InsightIntroduction;
