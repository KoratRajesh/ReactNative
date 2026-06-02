import { FlatList, Pressable, View } from 'react-native';
import { useMemo, useRef, useState } from 'react';

import {
  BottomSheet,
  BottomSheetProvider,
  BottomSheetRef,
  ScreenFrame,
  StyledText,
} from '@components';
import { useFetchCsFaqs } from '@hooks';
import { CustomerSupportFaq } from '@api';

import styles from './styles';
import { FaqSheet, Header, TicketStatus } from './components';
import { Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';

const CsFaqScreen = ({ navigation }: Props) => {
  const { data: csFaqsData } = useFetchCsFaqs();
  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const [selectedFaq, setSelectedFaq] = useState<string>();

  const faqData = useMemo(() => {
    if (!csFaqsData) return [];

    const categoriesToInclude = [
      'Premium features & subscriptions',
      'Match related',
      'Managing my profile',
      'Dating preferences',
      'Meme related',
      // 'Report a bug',
    ];

    const filteredFaqs = csFaqsData.data.filter((item) =>
      categoriesToInclude.includes(item.category)
    );

    return categoriesToInclude.map((category) => ({
      category,
      items: filteredFaqs.filter((item) => item.category === category),
    }));
  }, [csFaqsData]);

  const onPressFaq = (faq: string) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.CustomerSupport,
      eventName: 'FAQ clicked',
      properties: {
        faq,
      },
    });
    if (faq === 'Report a bug') {
      navigation.navigate('ReportCSBug');
      return;
    }
    setSelectedFaq(faq);
    bottomSheetRef.current?.present();
  };

  const renderItem = ({
    item,
    index,
  }: {
    item: typeof faqData[number];
    index: number;
  }) => {
    const { category, items } = item;
    return (
      <Pressable
        style={[styles.faqItem, index % 2 !== 0 ? styles.oddItem : null]}
        onPress={() => onPressFaq(category)}
      >
        <StyledText variant="h2">{items[0]['emoji']}</StyledText>
        <StyledText variant="b2-m">{category}</StyledText>
      </Pressable>
    );
  };

  const onPressFaqInSheet = (faq: CustomerSupportFaq) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.CustomerSupport,
      eventName: 'FAQ clicked in sheet',
      properties: {
        faq: faq.question,
      },
    });
    bottomSheetRef.current?.dismiss();
    navigation.navigate('CsFaqAnswer', { faqs: [faq] });
  };

  return (
    <BottomSheetProvider>
      <ScreenFrame>
        <View style={styles.wrapper}>
          <View>
            <Header />
          </View>
          <View style={styles.innerWrapper}>
            <FlatList
              bounces={false}
              contentContainerStyle={styles.listStyles}
              data={faqData}
              numColumns={2}
              renderItem={renderItem}
              ListHeaderComponent={
                <View style={styles.listHeader}>
                  <TicketStatus />
                  <StyledText variant="h4">Quick FAQs</StyledText>
                </View>
              }
            />
          </View>
        </View>
        <BottomSheet ref={bottomSheetRef}>
          <FaqSheet
            selectedFaq={selectedFaq ?? ''}
            onPressFaq={onPressFaqInSheet}
          />
        </BottomSheet>
      </ScreenFrame>
    </BottomSheetProvider>
  );
};

export default CsFaqScreen;
