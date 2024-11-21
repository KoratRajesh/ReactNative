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
    const categoryEmojiMap = new Map<
      number,
      { emoji: string; category: string }
    >();

    // Sort data by orderId first
    const sortedData = data.sort((a, b) => a.orderId - b.orderId);

    sortedData.forEach((item) => {
      // Only add the category if it hasn't been added before
      if (!categoryEmojiMap.has(item.tagId)) {
        categoryEmojiMap.set(item.tagId, {
          emoji: item.emoji,
          category: item.category,
        });
      }
    });

    return Array.from(categoryEmojiMap);
  }, [data]);

  const renderedList = categoryMap.map((item, index) => {
    const tagId = item[0];
    const { emoji, category } = item[1];
    const isLastItem = index === categoryMap.length - 1;
    const isFirstItem = index === 0;

    return (
      <Fragment key={category}>
        <Pressable
          style={[
            styles.textWrapper,
            styles.categoryBottom,
            !isFirstItem && styles.categoryTop,
          ]}
          onPress={() => onPressCategory(tagId, category)}
        >
          <StyledText style={styles.faqText}>{emoji}</StyledText>
          <StyledText style={styles.faqText}>{category}</StyledText>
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
