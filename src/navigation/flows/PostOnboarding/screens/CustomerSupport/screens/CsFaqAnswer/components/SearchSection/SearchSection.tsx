import { Dimensions, Platform, Pressable, View } from 'react-native';
import { ArrowIcon, Show, StyledText } from '@components';
import { useCallback, useState } from 'react';
import styles from './styles';
import { Props } from './types';
import { colors, dimensions, GTMaruFont } from '@foundation';
import Animated, { FadeIn } from 'react-native-reanimated';
import FaqCta from '../FaqCta';
import RenderHTML from 'react-native-render-html';

const arrowSize = dimensions[4];

const systemFont =
  Platform.OS === 'ios' ? [GTMaruFont.Medium] : [GTMaruFont.Medium];

const SearchSection = ({ faq, initialExpanded = true }: Props) => {
  const [expanded, setExpanded] = useState(initialExpanded);
  const [degrees, setDegrees] = useState(90);

  const toggleExpand = useCallback(() => {
    setExpanded(!expanded);
    if (expanded) {
      setDegrees(90);
    } else {
      setDegrees(-90);
    }
  }, [expanded]);

  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.questionWrapper} onPress={toggleExpand}>
        <StyledText style={styles.questionText} variant="b1-m">
          {faq?.question}
        </StyledText>
        <View
          style={{
            transform: [{ rotate: `${degrees}deg` }],
            width: arrowSize,
            aspectRatio: 1,
          }}
        >
          <ArrowIcon
            color={colors.primary.yaleBlue}
            size={arrowSize}
            strokeWidth={2}
          />
        </View>
      </Pressable>
      <Show when={expanded}>
        <Animated.View
          entering={FadeIn.duration(250)}
          style={{ gap: dimensions[4] }}
        >
          <RenderHTML
            baseStyle={{ color: colors.typography.onyx }}
            contentWidth={Dimensions.get('screen').width}
            systemFonts={systemFont}
            source={{
              html: faq?.htmlContent ?? '',
            }}
            tagsStyles={{
              p: styles.faqText,
              li: {
                fontFamily: GTMaruFont.Medium,
              },
            }}
          />
          <Show when={faq?.ctaDetails.show ?? false}>
            <FaqCta faq={faq} />
          </Show>
        </Animated.View>
      </Show>
    </View>
  );
};

export default SearchSection;
