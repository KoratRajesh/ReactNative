import { useMemo } from 'react';
import { Pressable, View } from 'react-native';

import { useFetchCsFaqs } from '@hooks';
import { StyledText } from '@components';

import type { Props } from './types';
import styles from './styles';

const FaqSheet = ({ selectedFaq, onPressFaq }: Props) => {
  const { data } = useFetchCsFaqs({ select: (data) => data.data });
  const faqList = useMemo(() => {
    if (!data) return [];
    return data.filter(
      (faq) => faq.category === selectedFaq && !faq.only_for_search
    );
  }, [data, selectedFaq]);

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
