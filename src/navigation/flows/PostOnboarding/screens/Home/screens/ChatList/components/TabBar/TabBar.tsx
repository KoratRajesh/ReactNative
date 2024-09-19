import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';

import { Show, StyledText } from '@components';
import { useChatUnreadQuery, useUserDetailsQuery } from '@hooks';
import { getAge } from '@utils';

import styles from './styles';

import type { Props } from './types';
import { IChatTab } from '../Header/types';

const TabBar = ({ options, initialValue, onChange }: Props) => {
  const [selectedOption, setSelectedOption] = useState(
    initialValue ?? options[0]
  );

  const { data: unreadData } = useChatUnreadQuery();
  const { data: dob = '' } = useUserDetailsQuery({
    select: (data) => data.dob,
  });
  const age = getAge(new Date(dob));
  const isUnderage = age ? age < 18 : false;

  useEffect(() => {
    setSelectedOption(initialValue ?? ('Matches' as IChatTab));
  }, [initialValue]);

  const changeSelectedOption = (newSelectedOption: IChatTab) => {
    setSelectedOption(newSelectedOption);
    if (onChange) {
      onChange(newSelectedOption);
    }
  };

  const isCommunityUnread = true;

  const renderedOptions = options.map((option) => {
    const isSelected = option === selectedOption;
    const pressHandler = () => changeSelectedOption(option);

    return (
      <Pressable key={option} style={styles.chip} onPress={pressHandler}>
        <View style={styles.singleTabWrapper}>
          <StyledText
            style={isSelected ? styles.selectedChipText : styles.onyxText}
            variant={isSelected ? 'b2-b' : 'b2-m'}
          >
            {option === 'Matches' ? (isUnderage ? 'BFF' : 'Matches') : option}
          </StyledText>
          <Show
            when={unreadData?.isFriendUnread ? option === 'Friends' : false}
          >
            <View style={styles.unreadIcon} />
          </Show>
          <Show when={unreadData?.isMatchUnread ? option === 'Matches' : false}>
            <View style={styles.unreadIcon} />
          </Show>
          <Show when={isCommunityUnread ? option === 'Community' : false}>
            <View style={styles.unreadIcon} />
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
