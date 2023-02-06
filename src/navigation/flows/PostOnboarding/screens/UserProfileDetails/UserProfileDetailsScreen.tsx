import { View } from 'react-native';
import { BlurView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, CrossIcon, EditIcon, IconButton, Stack } from '@components';
import { Card, ProfileProgressBar } from './components';

import styles from './styles';
import { dimensions } from '@foundation';

import { Props } from './types';

const UserProfileDetailsScreen = ({ navigation }: Props) => {
  const { bottom, top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingBottom: Math.max(dimensions[10], bottom),
    paddingTop: Math.max(top, dimensions[14]),
  };

  const navigateToPreviousScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const navigateToProfileEditScreen = () => {
    navigation.navigate('UserProfileEdit');
  };

  return (
    <BlurView style={[styles.wrapper, wrapperStyle]}>
      <Stack gap={dimensions[4.5]} style={styles.innerWrapper}>
        <View style={styles.closeButtonWrapper}>
          <IconButton
            icon={<CrossIcon size={dimensions[5]} />}
            onPress={navigateToPreviousScreen}
          />
        </View>

        <Stack gap={dimensions[5]} style={styles.contentContainer}>
          <Stack gap={dimensions[3]} style={styles.contentWrapper}>
            <ProfileProgressBar />
            <Card />
          </Stack>

          <Button
            colorScheme="yellow"
            icon={<EditIcon size={dimensions[4]} />}
            label="Edit profile"
            variant="primary"
            onPress={navigateToProfileEditScreen}
          />
        </Stack>
      </Stack>
    </BlurView>
  );
};

export default UserProfileDetailsScreen;
