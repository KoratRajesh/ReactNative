import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ProgressBar, ShadowOutlinedText, Stack } from '@components';
import { BottomSheetHost, ProfilePicCard } from './components';

import styles from './styles';
import { dimensions } from '@foundation';

const ProfileFormScreen = () => {
  const { top } = useSafeAreaInsets();
  const contentWrapperStyle = {
    paddingTop: Math.max(dimensions[14], top),
  };

  return (
    <View style={styles.wrapper}>
      <Stack
        gap={dimensions[8]}
        style={{ ...contentWrapperStyle, ...styles.contentWrapper }}
      >
        <View>
          <ShadowOutlinedText variant="h2-pro">MY PROFILE</ShadowOutlinedText>
        </View>
        <Stack gap={dimensions[5]} style={styles.innerWrapper}>
          <ProgressBar progress={10} />
          <ProfilePicCard />
        </Stack>
      </Stack>
      <BottomSheetHost />
    </View>
  );
};

export { ProfileFormScreen };
