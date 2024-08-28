import { Dimensions, Linking, Platform, Pressable, View } from 'react-native';
import Accordian from '../Accordian';
import { Divider, Show, StyledText } from '@components';
import FastImage from 'react-native-fast-image';
// import { AnalyticsManager, EventEnum } from '@managers';
import type { Props } from './types';
import styles from './styles';
import { colors, GTMaruFont } from '@foundation';
import { useAppAssets } from '@hooks';
import RenderHTML from 'react-native-render-html';

const systemFont =
  Platform.OS === 'ios' ? [GTMaruFont.Medium] : [GTMaruFont.Medium];

const FaqItem = ({ faq, i, totalItems, screen }: Props) => {
  const { data: metaLinks } = useAppAssets({
    select: (data) => data.meta,
  });
  const openFAQ = async () => {
    const uri = metaLinks?.faq ?? '';
    const canOpenLink = await Linking.canOpenURL(uri);
    if (canOpenLink) {
      Linking.openURL(uri ?? '');
    }
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.FaqScreen,
    //   eventName: 'For more queries',
    // });
  };

  return (
    <View key={faq.title} style={{ gap: 20 }}>
      <Accordian screen={screen} title={faq.title}>
        <RenderHTML
          baseStyle={{ color: colors.typography.onyx }}
          contentWidth={Dimensions.get('screen').width}
          systemFonts={systemFont}
          source={{
            html: faq.body,
          }}
          tagsStyles={{
            p: styles.faqText,
            li: {
              fontFamily: GTMaruFont.Medium,
            },
          }}
        />
      </Accordian>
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
        <Divider color={colors.divider.dividerWhiteDiv} />
      </Show>
    </View>
  );
};

export default FaqItem;
