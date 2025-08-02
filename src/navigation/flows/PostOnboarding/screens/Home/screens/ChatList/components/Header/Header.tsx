import { ArchiveIcon, OutlinedText, Show, TopNavIconButton } from '@components';
import { useAvailableCommunitiesQuery, useChatUnreadQuery } from '@hooks';

import { ChatListScreenNavigationProp } from '../../types';
import { HeaderProfileButton } from '../../../../components';
import { Props } from './types';
import TabBar from '../TabBar';
import { View } from 'react-native';
import { colors, dimensions } from '@foundation';
import { getChatTabs } from '../../tabs';
import styles from './styles';
import { useNavigation } from '@react-navigation/native';
import { AnalyticsManager, EventEnum } from '@managers';

const Header = ({
  selectedTab,
  changeSelectedTab,
  talkToUsButton,
  showArchived,
}: Props) => {
  const navigation = useNavigation<ChatListScreenNavigationProp>();

  const { data: unreadData } = useChatUnreadQuery();
  const { data: communityAvailaibilityData } = useAvailableCommunitiesQuery({});
  const TABS = getChatTabs((communityAvailaibilityData?.data.length ?? 0) > 0);

  const navigateToArchiveScreen = () => {
    navigation.navigate('ArchivedChats');
  };

  const navigateToProfileScreen = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MyProfileScreen,
      eventName: 'Opened',
    });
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
        <View style={{ flexDirection: 'row', gap: 4 }}>
          {talkToUsButton}
          <Show when={showArchived}>
            <TopNavIconButton
              size="md"
              icon={
                <View>
                  <ArchiveIcon
                    color={colors.primary.yaleBlue}
                    size={dimensions[5]}
                  />
                  <Show when={unreadData ? unreadData.isArchiveUnread : false}>
                    <View style={styles.unreadSign} />
                  </Show>
                </View>
              }
              onPress={navigateToArchiveScreen}
            />
          </Show>
        </View>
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
