import { ArrowIcon, Show, StyledText } from '@components';
import { colors } from '@foundation';
import { useState } from 'react';
import { View, Pressable } from 'react-native';
import type { Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';
import RenderHTML from 'react-native-render-html';
import Animated, { FadeInUp } from 'react-native-reanimated';
import styles from './styles';

const Accordian = ({ title, body }: Props) => {
  const [expanded, setExpanded] = useState(false);
  const [degrees, setDegrees] = useState(90);

  const logEvents = (eventName: string, properties: Record<string, string>) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.FaqScreen,
      eventName,
      properties,
    });
  };

  const toggleExpand = () => {
    setExpanded(!expanded);
    if (expanded) {
      setDegrees(90);
    } else {
      logEvents('Expand FAQ', { faq_title: title });
      setDegrees(-90);
    }
  };

  return (
    <>
      <Pressable
        style={{
          flexDirection: 'row',
          alignItems: 'center',
        }}
        onPress={toggleExpand}
      >
        <StyledText style={{ flex: 1 }}>{title}</StyledText>
        <View
          style={{
            transform: [{ rotate: `${degrees}deg` }],
            alignItems: 'flex-end',
          }}
        >
          <ArrowIcon color={colors.steelBlue} />
        </View>
      </Pressable>
      <Show when={expanded}>
        <Animated.View
          entering={FadeInUp}
          style={{ backgroundColor: colors.white }}
        >
          <RenderHTML
            baseStyle={{ color: colors.onyx }}
            contentWidth={300}
            source={{ html: body }}
            tagsStyles={{
              p: styles.text,
            }}
          />
        </Animated.View>
      </Show>
    </>
  );
};

export default Accordian;
