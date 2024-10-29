import {
  BottomSheet,
  BottomSheetRef,
  ScreenFrame,
  StyledText,
} from '@components';
import { FlatList, Pressable, View } from 'react-native';
import styles from './styles';
import { FaqSheet, Header } from './components';
import FastImage from 'react-native-fast-image';
import { useFetchCsFaqs } from '@hooks';
import { useMemo, useRef, useState } from 'react';
import { CustomerSupportFaq } from '@api';

const CsFaqScreen = () => {
  const { data: csFaqsData } = useFetchCsFaqs();
  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const [selectedFaq, setSelectedFaq] = useState<string>();

  const faqData = useMemo(() => {
    if (!csFaqsData) return [];
    return Object.entries(csFaqsData);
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
        <FaqSheet selectedFaq={selectedFaq ?? ''} />
      </BottomSheet>
    </ScreenFrame>
  );
};

export default CsFaqScreen;
