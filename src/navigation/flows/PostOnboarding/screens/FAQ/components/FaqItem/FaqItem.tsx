import { Linking, View } from 'react-native';
import Accordian from '../Accordian';
import { Divider, Show, TextButton } from '@components';
import FastImage from 'react-native-fast-image';
import Constants from 'expo-constants';
import { AnalyticsManager, EventEnum } from '@managers';
import type { Props } from './types';

const FAQ_URL: string =
  Constants.expoConfig?.extra?.faqUrl ??
  'https://schmooze.notion.site/Got-questions-8964f72fd55943fb9f292beca88fb4c3?pvs=4';

const FaqItem = ({ faq, i, totalItems }: Props) => {
  const openFAQ = async () => {
    const canOpenLink = await Linking.canOpenURL(FAQ_URL);
    if (canOpenLink) {
      Linking.openURL(FAQ_URL);
    }
    AnalyticsManager.logEvent({
      eventType: EventEnum.SettingsScreen,
      eventName: 'Pressed FAQ',
      properties: { screen: 'faq screen' },
    });
  };

  return (
    <View key={faq.title} style={{ gap: 12 }}>
      <Accordian body={faq.body} title={faq.title} />
      <Show
        when={i !== totalItems - 1}
        fallback={
          <View style={{ alignSelf: 'center' }}>
            <TextButton
              label="For more queries"
              icon={
                <FastImage
                  source={require('@images/common/openLink.webp')}
                  style={{ aspectRatio: 1, height: 12 }}
                />
              }
              onPress={openFAQ}
            />
          </View>
        }
      >
        <Divider />
      </Show>
    </View>
  );
};

export default FaqItem;
