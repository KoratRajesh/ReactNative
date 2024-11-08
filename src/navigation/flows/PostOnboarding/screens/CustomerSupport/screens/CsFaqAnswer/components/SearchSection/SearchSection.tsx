import { Pressable, View } from 'react-native';
import { ArrowIcon, BaseButton, Show, StyledText } from '@components';
import { useCallback, useState } from 'react';
import styles from './styles';
import { Props } from './types';
import { colors, dimensions } from '@foundation';
import Animated, { FadeIn } from 'react-native-reanimated';

const arrowSize = dimensions[4];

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
    <Pressable style={styles.wrapper} onPress={toggleExpand}>
      <View style={styles.questionWrapper}>
        <StyledText style={styles.questionText} variant="b1">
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
      </View>
      <Show when={expanded}>
        <Animated.View
          entering={FadeIn.duration(250)}
          style={{ gap: dimensions[6] }}
        >
          <StyledText variant="b2-m">{faq?.answer}</StyledText>
          <Show when={faq?.cta_details.show ?? false}>
            <BaseButton label={faq?.cta_details.text ?? ''} />
          </Show>
        </Animated.View>
      </Show>
    </Pressable>
  );
};

export default SearchSection;
