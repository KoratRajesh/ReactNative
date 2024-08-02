import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { ArchiveIcon, OutlinedText, Show, TopNavIconButton } from '@components';
import { dimensions } from '@foundation';
import { useChatUnreadQuery, useUserDetailsQuery } from '@hooks';
import { getAge } from '@utils';

import { HeaderProfileButton } from '../../../../components';
import TabBar from '../TabBar';
import { ChatListScreenNavigationProp } from '../../types';
import styles from './styles';

const Header = ({ selectedTab, changeSelectedTab }) => {
  const navigation = useNavigation<ChatListScreenNavigationProp>();

  const { data: unreadData } = useChatUnreadQuery();

  const { data: dob = '' } = useUserDetailsQuery({
    select: (data) => data.dob,
  });

  const age = getAge(new Date(dob ?? ''));
  const isUnderage = age ? age < 18 : false;
  const TABS = [isUnderage ? 'BFF' : 'Matches', 'Friends'] as const;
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
