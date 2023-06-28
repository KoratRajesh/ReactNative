import { useState } from 'react';
import { Image, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FriendsTab, MatchesTab } from './tabs';

import { TabBar } from './components';
import { HeaderProfileButton } from '../../components';
import { ArchiveIcon, TopNavIconButton, OutlinedText, Show } from '@components';

import styles from './styles';
import { dimensions } from '@foundation';

import type { Props } from './types';

const MAX_CHATROOMS_VISIBLE = 10;
const TABS = ['Matches', 'Friends'] as const;

const ChatListScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };

  const [selectedTab, setSelectedTab] = useState<typeof TABS[number]>(TABS[0]);
  const changeSelectedTab = (tab: string) => {
    if (tab === 'Matches' || tab === 'Friends') {
      setSelectedTab(tab);
    }
  };

  const navigateToProfileScreen = () => {
    // TODO: Reset to UserProfileOverview
    navigation.navigate('UserProfile', { screen: 'UserProfileEdit' });
  };

  const navigateToCSChatRoom = () => {
    navigation.navigate('ChatMessages', { screen: 'CSChatMessagesList' });
  };

  const navigateToArchiveScreen = () => {
    navigation.navigate('ArchivedChats');
  };

  return (
    <View style={[styles.wrapper, wrapperStyle]}>
      <View style={styles.header}>
        <HeaderProfileButton onPress={navigateToProfileScreen} />
        <View style={styles.headingWrapper}>
          <OutlinedText shadowVariant="sm" variant="h2-pro">
            Chats
          </OutlinedText>
        </View>
        <TopNavIconButton
          icon={<ArchiveIcon size={dimensions[4]} />}
          size="md"
          onPress={navigateToArchiveScreen}
        />
      </View>

      <View style={styles.card}>
        <View style={styles.tabSwitcherWrapper}>
          <TabBar options={TABS} onChange={changeSelectedTab} />
        </View>
        <View style={styles.cardContentWrapper}>
          <Show
            when={selectedTab === 'Matches'}
            fallback={
              <FriendsTab maxVisibleConversations={MAX_CHATROOMS_VISIBLE} />
            }
          >
            <MatchesTab maxVisibleConversations={MAX_CHATROOMS_VISIBLE} />
          </Show>
        </View>

        <Pressable style={styles.csButton} onPress={navigateToCSChatRoom}>
          <Image
            source={require('@images/common/boo.webp')}
            style={styles.csButtonImage}
          />
        </Pressable>
      </View>
    </View>
  );
};

export default ChatListScreen;
