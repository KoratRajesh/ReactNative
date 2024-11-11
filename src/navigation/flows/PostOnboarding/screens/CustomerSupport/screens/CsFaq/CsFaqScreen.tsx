import { FlatList, Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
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
import { FaqSheet, Header } from './components';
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
    const mappedFaqs = new Map<string, CustomerSupportFaq[]>();
    csFaqsData.data.forEach((item) => {
      if (!categoriesToInclude.includes(item.category)) return;
      mappedFaqs.set(item.category, [
        ...(mappedFaqs.get(item.category) ?? []),
        item,
      ]);
    });
    return Array.from(mappedFaqs);
  }, [csFaqsData]);

  const onPressFaq = (faq: string) => {
    setSelectedFaq(faq);
    bottomSheetRef.current?.present();
  };

  const renderItem = ({ item }: { item: [string, CustomerSupportFaq[]] }) => {
    const [title, faqs] = item;
    return (
      <Pressable style={styles.faqItem} onPress={() => onPressFaq(title)}>
        <StyledText variant="h3">{faqs[0]['emoji']}</StyledText>
        <StyledText variant="b2-m">{title}</StyledText>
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
          <View style={styles.ticketStatusWrapper}>
            <View style={styles.ticketStatusText}>
              <FastImage
                source={require('@images/customer-support/ticket-empty.webp')}
                style={styles.ticketImage}
              />
              <StyledText variant="b2-m">No open tickets!</StyledText>
            </View>
          </View>
          <FlatList
            contentContainerStyle={{ gap: 16, marginHorizontal: 4 }}
            data={faqData}
            numColumns={2}
            renderItem={renderItem}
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
