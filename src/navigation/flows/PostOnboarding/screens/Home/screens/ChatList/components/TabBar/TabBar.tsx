import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';

import { Show, StyledText } from '@components';

import styles from './styles';

import type { Props } from './types';
import { borderRadii, colors, dimensions } from '@foundation';
import { useChatUnreadQuery } from '@hooks';

const TabBar = <T extends string>({
  options,
  initialValue,
  onChange,
}: Props<T>) => {
  const [selectedOption, setSelectedOption] = useState(
    initialValue ?? options[0]
  );

  const { data: unreadData } = useChatUnreadQuery();

  useEffect(() => {
    setSelectedOption(initialValue ?? ('Matches' as T));
  }, [initialValue]);

  const changeSelectedOption = (newSelectedOption: T) => {
    setSelectedOption(newSelectedOption);
    if (onChange) {
      onChange(newSelectedOption);
    }
  };

  const renderedOptions = options.map((option) => {
    const isSelected = option === selectedOption;
    const pressHandler = () => changeSelectedOption(option);

    return (
      <Pressable key={option} style={styles.chip} onPress={pressHandler}>
        <View
          style={{
            flexDirection: 'row',
            gap: 8,
            alignItems: 'center',
          }}
        >
          <StyledText
            variant={isSelected ? 'b2-b' : 'b2-m'}
            style={
              isSelected
                ? styles.selectedChipText
                : { color: colors._newColors.typography.onyx }
            }
          >
            {option}
          </StyledText>
          <Show
            when={unreadData?.isFriendUnread ? option === 'Friends' : false}
          >
            <View
              style={{
                backgroundColor: colors._newColors.semantics.cinnamonRed,
                top: 1,
                height: dimensions[2],
                width: dimensions[2],
                borderRadius: borderRadii['full'],
              }}
            />
          </Show>
          <Show when={unreadData?.isMatchUnread ? option === 'Matches' : false}>
            <View
              style={{
                backgroundColor: colors._newColors.semantics.cinnamonRed,
                top: 1,
                height: dimensions[2],
                width: dimensions[2],
                borderRadius: borderRadii['full'],
              }}
            />
          </Show>
        </View>
        <Show when={isSelected}>
          <View style={styles.selectedChipBar} />
        </Show>
      </Pressable>
    );
  });

  return <View style={styles.wrapper}>{renderedOptions}</View>;
};

export default TabBar;
