import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { ArchiveIcon, OutlinedText, Show, TopNavIconButton } from '@components';
import { dimensions } from '@foundation';
import { useChatUnreadQuery, useUserDetailsQuery } from '@hooks';

import { HeaderProfileButton } from '../../../../components';
import TabBar from '../TabBar';
import { ChatListScreenNavigationProp } from '../../types';
import styles from './styles';
import { getChatTabs } from '../../tabs';
import { Props } from './types';

const Header = ({ selectedTab, changeSelectedTab }: Props) => {
  const navigation = useNavigation<ChatListScreenNavigationProp>();

  const { data: userData } = useUserDetailsQuery({
    select: (data) => ({ gender: data.gender }),
    notifyOnChangeProps: ['data'],
  });

  const { data: unreadData } = useChatUnreadQuery();

  const TABS = getChatTabs(userData?.gender === 'Female');

  const navigateToArchiveScreen = () => {
    navigation.navigate('ArchivedChats');
  };

  const navigateToProfileScreen = () => {
    navigation.navigate('UserProfile', {
      screen: 'UserProfileOverview',
      params: { initialCard: 'SUBSCRIPTION' },
    });
  };

  return (
    <>
      <View style={styles.header}>
        <HeaderProfileButton onPress={navigateToProfileScreen} />
        <View style={styles.headingWrapper}>
          <OutlinedText variant="h2-pro">Chats</OutlinedText>
        </View>
        <TopNavIconButton
          size="md"
          icon={
            <View>
              <ArchiveIcon size={dimensions[5]} />
              <Show when={unreadData ? unreadData.isArchiveUnread : false}>
                <View style={styles.unreadSign} />
              </Show>
            </View>
          }
          onPress={navigateToArchiveScreen}
        />
      </View>
      <View style={styles.tabSwitcherWrapper}>
        <TabBar
          initialValue={selectedTab}
          options={TABS}
          onChange={changeSelectedTab}
        />
      </View>
    </>
  );
};

export default Header;
