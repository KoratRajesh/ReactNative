import { View } from 'react-native';
import { BlurView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, CrossIcon, EditIcon, IconButton } from '@schmoozedating/oasis';
import { dimensions } from '@schmoozedating/oasis/foundation';

import { Card, ProfileProgressBar } from './components';

import styles from './styles';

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
      <View style={styles.closeButtonWrapper}>
        <IconButton
          icon={<CrossIcon size={dimensions[5]} />}
          onPress={navigateToPreviousScreen}
        />
      </View>

      <View style={styles.contentContainer}>
        <View style={styles.contentWrapper}>
          <ProfileProgressBar />
          <Card />
        </View>

        <Button
          colorScheme="yellow"
          icon={<EditIcon size={dimensions[4]} />}
          label="Edit profile"
          variant="primary"
          onPress={navigateToProfileEditScreen}
        />
      </View>
    </BlurView>
  );
};

export default UserProfileDetailsScreen;
