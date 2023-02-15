import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MatchesTab } from './tabs';

import { HeaderProfileButton } from './components';
import { ArchiveIcon, IconButton, OutlinedText, Stack } from '@components';

import styles from './styles';
import { dimensions } from '@foundation';

import { Props } from './types';

const ChatListScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };

  const goToProfileScreen = () => {
    navigation.navigate('UserProfile', { screen: 'UserProfileOverview' });
  };

  return (
    <View style={[styles.wrapper, wrapperStyle]}>
      <Stack gap={dimensions[5]} style={styles.innerWrapper}>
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
      </Stack>
    </View>
  );
};

export default ChatListScreen;
