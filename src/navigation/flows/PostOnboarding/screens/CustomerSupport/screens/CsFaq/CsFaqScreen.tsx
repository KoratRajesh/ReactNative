import { FlatList, Pressable, View } from 'react-native';
import { useMemo, useRef, useState } from 'react';

import {
  BottomSheet,
  BottomSheetRef,
  ScreenFrame,
  StyledText,
} from '@components';
import { useFetchCsFaqs } from '@hooks';
import { CustomerSupportFaq } from '@api';

import styles from './styles';
import { FaqSheet, Header, TicketStatus } from './components';
import { Props } from './types';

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
      'Report a bug',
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
    bottomSheetRef.current?.dismiss();
    setTimeout(() => {
      navigation.navigate('CsFaqAnswer', { faqs: [faq] });
    }, 100);
  };

  return (
    <ScreenFrame>
      <View style={styles.wrapper}>
        <Header />
        <View style={styles.innerWrapper}>
          <TicketStatus />
          <FlatList
            bounces={false}
            contentContainerStyle={{ gap: 16, paddingHorizontal: 20 }}
            data={faqData}
            numColumns={2}
            renderItem={renderItem}
            ListHeaderComponent={
              <StyledText variant="h4">Quick FAQs</StyledText>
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
  );
};

export default CsFaqScreen;
