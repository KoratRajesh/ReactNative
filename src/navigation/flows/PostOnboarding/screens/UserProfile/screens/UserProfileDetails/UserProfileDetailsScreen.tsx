import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  BaseButton,
  BlurView,
  CrossIcon,
  EditIcon,
  TopNavIconButton,
} from '@components';
import { Card, ProfileProgressBar } from './components';

import styles from './styles';
import { dimensions } from '@foundation';

import type { Props } from './types';

const UserProfileDetailsScreen = ({ navigation }: Props) => {
  const { bottom, top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingBottom: Math.max(bottom, dimensions[6]),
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
        <TopNavIconButton
          icon={<CrossIcon size={dimensions[5]} />}
          onPress={navigateToPreviousScreen}
        />
      </View>

      <View style={styles.contentContainer}>
        <View style={styles.contentWrapper}>
          <ProfileProgressBar />
          <Card />
        </View>

        <BaseButton
          icon={<EditIcon size={dimensions[4]} />}
          label="Edit profile"
          onPress={navigateToProfileEditScreen}
        />
      </View>
    </BlurView>
  );
};

export default UserProfileDetailsScreen;
