import { Linking, Pressable, View } from 'react-native';
import Accordian from '../Accordian';
import { Divider, Show, StyledText } from '@components';
import FastImage from 'react-native-fast-image';
import Constants from 'expo-constants';
// import { AnalyticsManager, EventEnum } from '@managers';
import type { Props } from './types';
import styles from './styles';
import { colors } from '@foundation';

const FAQ_URL: string =
  Constants.expoConfig?.extra?.faqUrl ??
  'https://schmooze.notion.site/Got-questions-8964f72fd55943fb9f292beca88fb4c3?pvs=4';

const FaqItem = ({ faq, i, totalItems, screen }: Props) => {
  const openFAQ = async () => {
    const canOpenLink = await Linking.canOpenURL(FAQ_URL);
    if (canOpenLink) {
      Linking.openURL(FAQ_URL);
    }
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.FaqScreen,
    //   eventName: 'For more queries',
    // });
  };

  return (
    <View key={faq.title} style={{ gap: 20 }}>
      <Accordian body={faq.body} screen={screen} title={faq.title} />
      <Show
        when={i !== totalItems - 1}
        fallback={
          <Pressable style={styles.textButton} onPress={openFAQ}>
            <StyledText style={styles.text}>For more queries</StyledText>
            <FastImage
              source={require('@images/common/openLink.webp')}
              style={styles.openLinkIcon}
            />
          </Pressable>
        }
      >
        <Divider color={colors._newColors.divider.dividerWhiteDiv} />
      </Show>
    </View>
  );
};

export default FaqItem;
