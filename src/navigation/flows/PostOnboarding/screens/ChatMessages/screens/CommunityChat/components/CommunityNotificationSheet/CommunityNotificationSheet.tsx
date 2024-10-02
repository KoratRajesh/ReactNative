import { Platform, View } from 'react-native';
import { useCallback, useEffect, useState } from 'react';
import notifee from '@notifee/react-native';

import { Divider, Show, StyledText, Switch } from '@components';
import { colors } from '@foundation';
import {
  useFetchCommunityNotifications,
  useUpdateCommunityNotification,
} from '@hooks';

import styles from './styles';
import { Props } from './types';
import { openNotificationSettings } from '@utils';

const channelMap = [
  {
    id: 'C_SCHMOOZE__COMMUNITY_NEW_MESSAGE',
    name: 'New messages in Community',
  },
  {
    id: 'C_SCHMOOZE__COMMUNITY_MESSAGE_REACTION',
    name: 'Reactions on your messages',
  },
  {
    id: 'C_SCHMOOZE__COMMUNITY_MESSAGE_REPLY',
    name: 'Replies on your messages',
  },
];

const CommunityNotificationSheet = ({ showHeader = false }: Props) => {
  const { data: iosChannels } = useFetchCommunityNotifications({});
  const { mutate } = useUpdateCommunityNotification({});

  const [channels, setChannels] = useState<Set<string>>(new Set());

  const onChange = (isSelected: boolean, id: string) => {
    const isIos = Platform.OS === 'ios';
    if (isIos) {
      const newChannels = new Set(channels);
      if (isSelected) {
        newChannels.add(id);
      } else {
        newChannels.delete(id);
      }
      setChannels(newChannels);
      const payload = {
        new_messages: newChannels.has('C_SCHMOOZE__COMMUNITY_NEW_MESSAGE'),
        reactions_on_message: newChannels.has(
          'C_SCHMOOZE__COMMUNITY_MESSAGE_REACTION'
        ),
        replies_on_message: newChannels.has(
          'C_SCHMOOZE__COMMUNITY_MESSAGE_REPLY'
        ),
      };
      mutate({ payload: { preferences: payload } });
    } else {
      openNotificationSettings();
    }
  };

  const calculateSelectedChannels = useCallback(() => {
    if (Platform.OS === 'ios') {
      const newChannels = new Set<string>();
      if (!iosChannels) return;
      const iosChannelsList = Object.keys(iosChannels);
      iosChannelsList?.forEach((channel) => {
        if (channelMap.some((option) => option.id === iosChannels[channel])) {
          newChannels.add(channel);
        }
      });
      setChannels(newChannels);
    } else {
      // Android
      notifee.getChannels().then((channels) => {
        const newChannels = new Set<string>();
        channels.forEach((channel) => {
          // channel is in channel map and !channel.blocked
          if (
            channelMap.some((option) => option.id === channel.id) &&
            !channel.blocked
          ) {
            newChannels.add(channel.id);
          }
        });
        setChannels(newChannels);
      });
    }
  }, [iosChannels]);

  useEffect(() => {
    calculateSelectedChannels();
  }, [calculateSelectedChannels]);

  const renderedOptions = channelMap.map((option, index) => {
    const isLast = index === channelMap.length - 1;
    return (
      <View key={option.id}>
        <View style={styles.option}>
          <StyledText style={styles.text}>{option.name}</StyledText>
          <Switch
            isSelected={channels.has(option.id)}
            onChange={(isSelected) => onChange(isSelected, option.id)}
          />
        </View>
        <Show when={!isLast}>
          <View style={styles.divider}>
            <Divider color={colors.divider.dividerBlueDiv} />
          </View>
        </Show>
      </View>
    );
  });
  return (
    <View style={styles.wrapper}>
      <Show when={showHeader}>
        <StyledText variant="h4">Manage community notifications</StyledText>
      </Show>
      {renderedOptions}
    </View>
  );
};

export default CommunityNotificationSheet;
