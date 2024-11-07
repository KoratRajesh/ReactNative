import { Pressable, View } from 'react-native';
import { ArrowIcon, BaseButton, Show, StyledText } from '@components';
import { useCallback, useState } from 'react';
import styles from './styles';
import { Props } from './types';
import { colors, dimensions } from '@foundation';
import Animated, { FadeIn } from 'react-native-reanimated';

const arrowSize = dimensions[4];

const SearchSection = ({ faq }: Props) => {
  const [expanded, setExpanded] = useState(true);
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
      <StyledText variant="h4">Search Results</StyledText>
      <View style={styles.innerWrapper}>
        <Pressable style={styles.questionWrapper} onPress={toggleExpand}>
          <StyledText style={styles.questionText} variant="b1">
            {faq.question}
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
            style={{ gap: dimensions[6] }}
          >
            <StyledText variant="b2-m">{faq.answer}</StyledText>
            <Show when={faq.cta_details.show}>
              <BaseButton label={faq.cta_details.text} />
            </Show>
          </Animated.View>
        </Show>
      </View>
    </View>
  );
};

export default SearchSection;
