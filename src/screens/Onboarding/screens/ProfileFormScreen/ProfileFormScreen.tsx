import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ShadowOutlinedText, Stack } from '@components';
import {
  BottomSheetHost,
  KeyboardAccessoryViewHost,
  ProfileCard,
  ProfileProgressBar,
} from './components';

import styles from './styles';
import { dimensions } from '@foundation';

const ProfileFormScreen = () => {
  const { top, bottom } = useSafeAreaInsets();
  const contentWrapperStyle = { paddingTop: Math.max(top, dimensions[14]) };
  const innerWrapperStyle = {
    ...styles.innerWrapper,
    paddingBottom: Math.max(dimensions[10], bottom),
  };

  return (
    <View style={styles.wrapper}>
      <Stack
        gap={dimensions[5]}
        style={{
          ...contentWrapperStyle,
          ...styles.contentWrapper,
        }}
      >
        <View>
          <ShadowOutlinedText variant="h2-pro">MY PROFILE</ShadowOutlinedText>
        </View>
        <Stack gap={dimensions[4]} style={innerWrapperStyle}>
          <ProfileProgressBar />
          <ProfileCard />
        </Stack>
      </Stack>
      <BottomSheetHost />
      <KeyboardAccessoryViewHost />
    </View>
  );
};

export { ProfileFormScreen };
