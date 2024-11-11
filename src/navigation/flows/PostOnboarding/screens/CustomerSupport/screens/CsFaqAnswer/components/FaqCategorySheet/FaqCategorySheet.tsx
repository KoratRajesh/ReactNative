import { Fragment, useMemo } from 'react';
import { Pressable, View } from 'react-native';

import { useFetchCsFaqs } from '@hooks';
import { Divider, Show, StyledText } from '@components';

import type { Props } from './types';
import styles from './styles';
import { colors } from '@foundation';

const FaqCategorySheet = ({ onPressCategory }: Props) => {
  const { data } = useFetchCsFaqs({ select: (data) => data.data });
  const categoryMap = useMemo(() => {
    if (!data) return [];
    const categoryEmojiMap = new Map<string, string>();
    data.forEach((item) => {
      // Only add the category if it hasn't been added before
      if (!categoryEmojiMap.has(item.category)) {
        categoryEmojiMap.set(item.category, item.emoji);
      }
    });

    return Array.from(categoryEmojiMap, ([category, emoji]) => ({
      category,
      emoji,
    }));
  }, [data]);

  const renderedList = categoryMap.map((item, index) => {
    const isLastItem = index === categoryMap.length - 1;
    const isFirstItem = index === 0;

    return (
      <Fragment key={item.category}>
        <Pressable
          style={[
            styles.textWrapper,
            styles.categoryBottom,
            !isFirstItem && styles.categoryTop,
          ]}
          onPress={() => onPressCategory(item.category)}
        >
          <StyledText style={styles.faqText}>{item.emoji}</StyledText>
          <StyledText style={styles.faqText}>{item.category}</StyledText>
        </Pressable>
        <Show when={!isLastItem}>
          <Divider color={colors.divider.dividerWhiteDiv} />
        </Show>
      </Fragment>
    );
  });

  return (
    <View style={styles.wrapper}>
      <StyledText variant="h3">Your query is related to?</StyledText>
      <View>{renderedList}</View>
    </View>
  );
};

export default FaqCategorySheet;
