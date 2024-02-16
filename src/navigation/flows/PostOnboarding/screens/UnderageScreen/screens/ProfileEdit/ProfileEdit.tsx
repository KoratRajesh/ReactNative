import { View } from 'react-native';

import {
  BackWithShaftIcon,
  BaseButton,
  ScreenFrame,
  TopNavIconButton,
} from '@components';

import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { dimensions } from '@foundation';
import { EditProfileCard } from './components';

const ProfileEdit = () => {
  const { top } = useSafeAreaInsets();
  const wrapperStyles = {
    paddingTop: Math.max(top, dimensions[12]),
  };
  const navigateToEditProfile = (section: string) => {
    console.log({ section });
  };

  const onSubmit = () => {
    console.log('submit');
  };
  return (
    <ScreenFrame>
      <View style={styles.wrapper}>
        <View style={[styles.header, wrapperStyles]}>
          <TopNavIconButton icon={<BackWithShaftIcon size={dimensions[4]} />} />
        </View>
        <EditProfileCard navigateToEditProfile={navigateToEditProfile} />
      </View>
      <View style={styles.buttonWrapper}>
        <BaseButton label={'Continue'} onPress={onSubmit} />
      </View>
    </ScreenFrame>
  );
};

export default ProfileEdit;
