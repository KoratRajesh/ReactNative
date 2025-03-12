import { ArrowIcon, Show, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { forwardRef, useCallback, useImperativeHandle, useState } from 'react';
import { View, Pressable } from 'react-native';
import type { AccordianRef, Props } from './types';
import Animated, { FadeIn } from 'react-native-reanimated';

const arrowSize = dimensions[4];

const Accordian = forwardRef<AccordianRef, Props>(
  ({ title, containerStyle, initiallyExpanded = false, children }, ref) => {
    const [expanded, setExpanded] = useState(initiallyExpanded);
    const [degrees, setDegrees] = useState(90);

    const toggleExpand = useCallback(() => {
      setExpanded(!expanded);
      if (expanded) {
        setDegrees(90);
      } else {
        setDegrees(-90);
      }
    }, [expanded]);

    const collapseAccordian = () => {
      setExpanded(false);
      setDegrees(90);
    };
    const expandAccordian = () => {
      setExpanded(true);
      setDegrees(-90);
    };

    useImperativeHandle(
      ref,
      () => {
        return {
          collapseAccordian,
          expandAccordian,
          toggleAccordian: toggleExpand,
        };
      },
      [toggleExpand]
    );

    return (
      <View style={containerStyle}>
        <Pressable
          style={{
            flexDirection: 'row',
          }}
          onPress={toggleExpand}
        >
          <StyledText
            style={{ flex: 1, marginRight: dimensions[1.5] }}
            variant="b1-m"
          >
            {title}
          </StyledText>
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
  }
);

export default Accordian;
