import { ArrowIcon, Show, StyledText } from '@components';
import { GTMaruFont, colors } from '@foundation';
import { useState } from 'react';
import { View, Pressable, Platform, Dimensions } from 'react-native';
import type { Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';
import RenderHTML from 'react-native-render-html';
import styles from './styles';
import Animated, { FadeIn } from 'react-native-reanimated';

const systemFont =
  Platform.OS === 'ios' ? [GTMaruFont.Medium] : [GTMaruFont.Medium];

const Accordian = ({ title, body, screen }: Props) => {
  const [expanded, setExpanded] = useState(false);
  const [degrees, setDegrees] = useState(90);

  const logEvents = (eventName: string, properties: Record<string, string>) => {
    AnalyticsManager.logEvent({
      eventType:
        screen === 'ugc' ? EventEnum.UGCFaqScreen : EventEnum.FaqScreen,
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
    <View>
      <Pressable
        style={{
          flexDirection: 'row',
          alignItems: 'center',
        }}
        onPress={toggleExpand}
      >
        <StyledText style={{ flex: 1, marginRight: 12 }}>{title}</StyledText>
        <View
          style={{
            transform: [{ rotate: `${degrees}deg` }],
            alignItems: 'flex-end',
          }}
        >
          <ArrowIcon color={colors.steelBlue} strokeWidth={2} />
        </View>
      </Pressable>
      <Show when={expanded}>
        <Animated.View
          entering={FadeIn.duration(250)}
          style={{ backgroundColor: colors.white }}
        >
          <RenderHTML
            baseStyle={{ color: colors.onyx }}
            contentWidth={Dimensions.get('screen').width}
            systemFonts={systemFont}
            source={{
              html: body,
            }}
            tagsStyles={{
              p: styles.text,
              li: { fontFamily: GTMaruFont.Medium, margin: 4 },
            }}
          />
        </Animated.View>
      </Show>
    </View>
  );
};

export default Accordian;
