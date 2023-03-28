import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MatchesTab } from './tabs';

import { HeaderProfileButton } from '../../components';
import { ArchiveIcon, IconButton, OutlinedText } from '@components';

import styles from './styles';
import { dimensions } from '@foundation';

import type { Props } from './types';

const MAX_CHATROOMS_VISIBLE = 10;

const ChatListScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };

  const goToProfileScreen = () => {
    // TODO: Reset to UserProfileOverview
    navigation.navigate('UserProfile', { screen: 'UserProfileEdit' });
  };

  return (
    <View style={[styles.wrapper, wrapperStyle]}>
      <View style={styles.header}>
        <HeaderProfileButton onPress={goToProfileScreen} />
        <View style={styles.headingWrapper}>
          <OutlinedText shadowVariant="sm" variant="h2-pro">
            Chats
          </OutlinedText>
        </View>
        <IconButton icon={<ArchiveIcon size={dimensions[4]} />} size="md" />
      </View>

      <View style={styles.card}>
        <MatchesTab maxVisibleConversations={MAX_CHATROOMS_VISIBLE} />
      </View>
    </View>
  );
};

export default ChatListScreen;
