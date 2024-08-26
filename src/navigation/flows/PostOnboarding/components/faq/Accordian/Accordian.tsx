import { ArrowIcon, Show, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { useState } from 'react';
import { View, Pressable } from 'react-native';
import type { Props } from './types';
import Animated, { FadeIn } from 'react-native-reanimated';
const arrowSize = dimensions[4];
const Accordian = ({
  title,
  containerStyle,
  initiallyExpanded = false,
  children,
}: Props) => {
  const [expanded, setExpanded] = useState(initiallyExpanded);
  const [degrees, setDegrees] = useState(90);

  const toggleExpand = () => {
    setExpanded(!expanded);
    if (expanded) {
      setDegrees(90);
    } else {
      // logEvents('Expand FAQ', { faq_title: title });
      setDegrees(-90);
    }
  };

  return (
    <View style={containerStyle}>
      <Pressable
        style={{
          flexDirection: 'row',
        }}
        onPress={toggleExpand}
      >
        <StyledText style={{ flex: 1 }}>{title}</StyledText>
        <View
          style={{
            transform: [{ rotate: `${degrees}deg` }],
            alignItems: 'flex-end',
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
          style={{ backgroundColor: colors.common.white }}
        >
          {children}
        </Animated.View>
      </Show>
    </View>
  );
};

export default Accordian;
