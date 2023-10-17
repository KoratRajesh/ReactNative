import { ArrowIcon, Show, StyledText } from '@components';
import { GTMaruFont, colors } from '@foundation';
import { useState } from 'react';
import {
  View,
  Pressable,
  Platform,
  Dimensions,
  UIManager,
  LayoutAnimation,
} from 'react-native';
import type { Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';
import RenderHTML from 'react-native-render-html';
import styles from './styles';

const systemFont =
  Platform.OS === 'ios' ? [GTMaruFont.Medium] : [GTMaruFont.Medium];

if (Platform.OS === 'android') {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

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
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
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
        <View style={{ backgroundColor: colors.white }}>
          {/* <StyledText style={styles.text}>{body}</StyledText> */}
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
        </View>
      </Show>
    </View>
  );
};

export default Accordian;
