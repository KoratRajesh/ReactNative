import { AnalyticsManager, EventEnum } from '@managers';
import { Pressable, View } from 'react-native';
import { Show, StyledText } from '@components';
import {
  useAvailableCommunitiesQuery,
  useChatUnreadQuery,
  useGetCommunityInfo,
  useJoinedCommunitiesQuery,
  useUserDetailsQuery,
} from '@hooks';
import { useEffect, useState } from 'react';

import { IChatTab } from '../Header/types';
import type { Props } from './types';
import { getAge } from '@utils';
import styles from './styles';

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
    if (newSelectedOption === 'Community') {
      AnalyticsManager.logEvent({
        eventType: EventEnum.CommunityChat,
        eventName: 'Community Tab clicked',
      });
    }
    if (onChange) {
      onChange(newSelectedOption);
    }
  };

  const { data: joinedCommunities } = useJoinedCommunitiesQuery();

  const { data: userId } = useUserDetailsQuery({
    select: (data) => data.userId,
  });

  const { data: communityAvailaibilityData } = useAvailableCommunitiesQuery({});

  const { data: communityData } = useGetCommunityInfo({
    communityIdentifiers:
      communityAvailaibilityData?.data.map((a) => {
        return a.community_identifier;
      }) ?? [],
  });

  let isCommunityUnread = false;
  if (communityData)
    for (const community of communityData) {
      if (
        community.lastMessageDetails != null &&
        community.lastMessageDetails.createdAt >
          (joinedCommunities && joinedCommunities[community.chatroomIdentifier]
            ? joinedCommunities[community.chatroomIdentifier].last_read_time ??
              0
            : 0) &&
        community.lastMessageDetails.sender != userId
      ) {
        isCommunityUnread = true;
      }
    }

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
