import { ArchiveIcon, OutlinedText, Show, TopNavIconButton } from '@components';
import { useAvailableCommunitiesQuery, useChatUnreadQuery } from '@hooks';

import { ChatListScreenNavigationProp } from '../../types';
import { Props } from './types';
import TabBar from '../TabBar';
import { Pressable, View } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';
import { getChatTabs } from '../../tabs';
import styles from './styles';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { NewMatchesSection } from '../../tabs/Matches/components';
import { ScrollView } from 'react-native-gesture-handler';

const Header = ({
  selectedTab,
  changeSelectedTab,
  talkToUsButton,
  showArchived,
}: Props) => {
  const navigation = useNavigation<ChatListScreenNavigationProp>();

  const { data: unreadData } = useChatUnreadQuery();
  const { data: communityData } = useAvailableCommunitiesQuery({});
  const showCommunityTab = (communityData?.data.length ?? 0) > 0;
  const TABS = getChatTabs(showCommunityTab);

  const navigateToArchiveScreen = () => {
    navigation.navigate('ArchivedChats');
  };

  return (
    <LinearGradient
      colors={['#DBEEFC', '#B5DDF7']}
      end={{ x: 0, y: 1 }}
      start={{ x: 0, y: 0 }}
      style={{
        borderBottomRightRadius: borderRadii.xl,
        borderBottomLeftRadius: borderRadii.xl,
        gap: dimensions[3],
        paddingBottom: dimensions[4],
      }}
    >
      <View style={styles.header}>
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
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: dimensions[4],
        }}
      >
        <Pressable>
          <TabBar
            initialValue={selectedTab}
            options={TABS}
            onChange={changeSelectedTab}
          />
        </Pressable>
      </ScrollView>
      {selectedTab === 'Matches' && <NewMatchesSection />}
    </LinearGradient>
  );
};

export default Header;
