import { Pressable, View } from 'react-native';
import { BaseButton, Divider, Radio, Show, StyledText } from '@components';

import styles from './styles';
import type { Props } from './types';
import { Fragment, useState } from 'react';
import { colors } from '@foundation';
const reasons = [
  'Not helpful',
  'Answer doesn’t make sense',
  'Disagree with feedback',
  'Technical issues',
  'Other',
];
const PromptFedbackSheet = ({ onSubmit }: Props) => {
  const [selectedReason, setSelectedReason] = useState<string | null>(null);
  const onItemPress = (item: string) => {
    setSelectedReason(item);
  };
  const onSubmitPress = () => {
    if (selectedReason) {
      onSubmit(selectedReason);
    }
  };
  const renderReasons = reasons.map((item, index) => {
    const isLast = index === reasons.length - 1;
    const isFirst = index === 0;
    const isSelected = selectedReason === item;
    return (
      <Fragment key={item}>
        <Pressable
          style={[
            styles.item,
            !isFirst && styles.itemTopPadding,
            !isLast && styles.itemBottomPadding,
          ]}
          onPress={() => onItemPress(item)}
        >
          <Radio isSelected={isSelected} />
          <StyledText
            style={isSelected ? styles.selectedItemText : styles.itemText}
            variant="b1-m"
          >
            {item}
          </StyledText>
        </Pressable>
        <Show when={!isLast}>
          <Divider color={colors.divider.dividerWhiteDiv} />
        </Show>
      </Fragment>
    );
  });
  return (
    <View style={styles.wrapper}>
      <StyledText variant="h4">Tell us more</StyledText>
      <View>{renderReasons}</View>
      <BaseButton
        isDisabled={!selectedReason}
        label="Submit"
        onPress={onSubmitPress}
      />
    </View>
  );
};

export default PromptFedbackSheet;
