import { View } from 'react-native';

import {
  BackWithShaftIcon,
  BaseButton,
  ScreenFrame,
  TopNavIconButton,
} from '@components';

import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { dimensions } from '@foundation';
import { EditProfileCard } from './components';

import { Props } from './types';
import styles from './styles';
import { EditProfileSectionEnum } from '../../../UserProfile/types';

const ProfileEdit = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyles = {
    paddingTop: Math.max(top, dimensions[12]),
  };
  const navigateToEditProfile = (section: EditProfileSectionEnum) => {
    navigation.navigate('UserProfile', {
      screen: 'UserProfileEdit',
      params: { scrollToSection: section, incognitoStatus: false },
    });
  };

  const onSubmit = () => {
    setTimeout(() => {
      navigation.navigate('Home', { screen: 'MemeSwipe' });
    }, 10);
  };
  return (
    <ScreenFrame>
      <View style={styles.wrapper}>
        <View style={[styles.header, wrapperStyles]}>
          <TopNavIconButton
            icon={<BackWithShaftIcon size={dimensions[4]} />}
            onPress={() => navigation.goBack()}
          />
        </View>

        <EditProfileCard navigateToEditProfile={navigateToEditProfile} />
      </View>
      <View style={styles.buttonWrapper}>
        <BaseButton label={'Skip'} onPress={onSubmit} />
      </View>
    </ScreenFrame>
  );
};

export default ProfileEdit;
