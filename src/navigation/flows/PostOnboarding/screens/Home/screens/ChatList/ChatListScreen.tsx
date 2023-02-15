import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArchiveIcon, IconButton, OutlinedText } from '@schmoozedating/oasis';
import { dimensions } from '@schmoozedating/oasis/foundation';

import { MatchesTab } from './tabs';

import { HeaderProfileButton } from './components';

import styles from './styles';

import type { Props } from './types';

const ChatListScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };

  const goToProfileScreen = () => {
    navigation.navigate('UserProfile', { screen: 'UserProfileOverview' });
  };

  return (
    <View style={[styles.wrapper, wrapperStyle]}>
      <View style={styles.header}>
        <HeaderProfileButton onPress={goToProfileScreen} />
        <OutlinedText shadowVariant="lg" variant="h2-pro">
          Chats
        </OutlinedText>
        <IconButton icon={<ArchiveIcon size={dimensions[5]} />} />
      </View>

      <View style={styles.card}>
        <MatchesTab />
      </View>
    </View>
  );
};

export default ChatListScreen;
