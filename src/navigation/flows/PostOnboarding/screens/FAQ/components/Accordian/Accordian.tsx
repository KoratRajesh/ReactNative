import { ArrowIcon, Show, StyledText } from '@components';
import { colors } from '@foundation';
import { useState } from 'react';
import {
  View,
  LayoutAnimation,
  Platform,
  UIManager,
  Pressable,
} from 'react-native';
import type { Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';

if (Platform.OS === 'android') {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}
// const source: HTMLSource = {
//   html: `<ul>
//   <li>Firstly, jazz up your profile to show off your interests and photos where your face is clearly visible.</li>
//   <li>Use a profile picture that shows off your best side, pick a good prompt and write a quirky answer or make your Bio a little more interesting.</li>
//   <li>Verifying your photos helps with credibility and increases your chance of getting Schmoozed.</li>
// </ul>
// <p>If you really like someone, you can SuperVibe them or you can then give them an interesting compliment that would be a good conversation starter with your potential match. We see that compliments truly increase the success rate of matches.</p>
// <p>And do keep swiping memes regularly so that more people see your profile and get to Schmooze you :)</p>
// `,
// };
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
    <View style={{ gap: 16 }}>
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
        <StyledText style={{ color: colors.onyx }} variant="b2-m">
          {body}
          {/* <RenderHtml source={source} /> */}
        </StyledText>
      </Show>
    </View>
  );
};

export default Accordian;
