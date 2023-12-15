import { Fragment, useMemo } from 'react';
import { View } from 'react-native';

import { Show, StyledText } from '@components';

import { Header, HeartDivider } from './components';
import styles from './styles';
import type { Props } from './types';

const CompatibleCategories = ({ cardDetails }: Props) => {
  const tags = useMemo(() => {
    if (!cardDetails.compatibleTags?.tags) return [];
    return cardDetails.compatibleTags?.tags;
  }, [cardDetails.compatibleTags?.tags]);

  const renderTags = tags.map((item, index) => {
    const isLastItem = index === tags.length - 1;
    return (
      <Fragment key={item}>
        <StyledText key={item} style={styles.categoryText} variant="h2">
          {item}
        </StyledText>
        <Show when={!isLastItem}>
          <View style={styles.divider}>
            <HeartDivider />
          </View>
        </Show>
      </Fragment>
    );
  });
  return (
    <View style={styles.wrapper}>
      <View style={{ paddingHorizontal: 20 }}>
        <Header title={cardDetails.compatibleTags?.header ?? ''} />
      </View>
      <View style={styles.tagsWrapper}>{renderTags}</View>
    </View>
  );
};

export default CompatibleCategories;
