import { useMemo } from 'react';
import { Pressable, View } from 'react-native';

import { useFetchCsFaqs } from '@hooks';
import { StyledText } from '@components';
import { CustomerSupportFaq } from '@api';

import type { Props } from './types';
import styles from './styles';

const FaqSheet = ({ selectedFaq }: Props) => {
  const { data } = useFetchCsFaqs({});
  const faqList = useMemo(() => {
    if (!data) return [];
    return data[selectedFaq];
  }, [data, selectedFaq]);

  const onPressFaq = (faq: CustomerSupportFaq) => {
    console.log(faq);
  };

  const renderedList = faqList.map((faq) => {
    return (
      <Pressable
        key={faq.question}
        style={styles.textWrapper}
        onPress={() => onPressFaq(faq)}
      >
        <StyledText style={styles.faqText}>{faq.question}</StyledText>
      </Pressable>
    );
  });

  return (
    <View style={styles.wrapper}>
      <StyledText variant="h3">{selectedFaq}</StyledText>
      <View style={styles.innerWrapper}>
        <StyledText variant="b2-m">Select your issue</StyledText>
        {renderedList}
      </View>
    </View>
  );
};

export default FaqSheet;
