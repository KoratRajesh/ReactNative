import type { FontVariants, Props } from './types';
import { Fragment, useMemo } from 'react';
import {
  Header,
  HeartDivider,
} from '@navigation/flows/PostOnboarding/components/profile/PendingMatchCard/components/Fields/HumorMatch/components/CompatibleCategories/components';
import { Show, StyledText } from '@components';

import { View } from 'react-native';
import { dimensions } from '@foundation';
import styles from './styles';

const CompatibleCategories = ({ cardDetails, variant = 'lg' }: Props) => {
  const fontsVariant: FontVariants = {
    header: variant === 'sm' ? 'b2-m' : 'b-ultra',
    category: variant === 'sm' ? 'b2-m' : 'h2',
  };
  const wrapperStyles = {
    paddingTop: variant === 'sm' ? 24 : 0,
    paddingBottom: variant === 'sm' ? 24 : 0,
    gap: variant === 'sm' ? dimensions[6] : dimensions[10],
  };
  const tags = useMemo(() => {
    if (!cardDetails?.compatibleTags?.tags) return [];
    return cardDetails?.compatibleTags?.tags;
  }, [cardDetails?.compatibleTags?.tags]);

  const renderTags = tags.map((item, index) => {
    const isLastItem = index === tags.length - 1;
    return (
      <Fragment key={item}>
        <StyledText
          key={item}
          style={styles.categoryText}
          variant={fontsVariant.category}
        >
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
    <View style={[styles.wrapper, wrapperStyles]}>
      <View>
        <Header
          title={cardDetails?.compatibleTags?.header ?? ''}
          variant={variant}
        />
      </View>
      <View style={styles.tagsWrapper}>{renderTags}</View>
    </View>
  );
};

export default CompatibleCategories;
