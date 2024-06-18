import { View } from 'react-native';
import { HeaderProfileButton } from '../../../../components';
import { ArchiveIcon, OutlinedText, Show, TopNavIconButton } from '@components';
import { dimensions } from '@foundation';
import styles from './styles';
import { useChatUnreadQuery } from '@hooks';
import { useNavigation } from '@react-navigation/native';
import { ChatListScreenNavigationProp } from '../../types';
import TabBar from '../TabBar';
const TABS = ['Matches', 'Friends'] as const;
const Header = ({ selectedTab, changeSelectedTab }) => {
  const navigation = useNavigation<ChatListScreenNavigationProp>();
  const { data: unreadData } = useChatUnreadQuery();
  const navigateToArchiveScreen = () => {
    navigation.navigate('ArchivedChats');
  };
  const navigateToProfileScreen = () => {
    navigation.navigate('UserProfile', {
      screen: 'UserProfileOverview',
      params: { initialCard: 'SUBSCRIPTION' },
    });
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.FeedScreen,
    //   eventName: 'Profile Button',
    //   properties: {
    //     screen: 'Chatlist screen',
    //   },
    // });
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
