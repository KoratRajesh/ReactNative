import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { OutlinedText, ScreenFrame, WavyBottomSheetHost } from '@components';
import { KeyboardAccessoryViewHost, ProfileCard } from './components';
import { ProfileProgressBar } from '../../components';

import { useStartOnboardingHandler } from '../../providers';

import styles from './styles';
import { dimensions } from '@foundation';

import type { Props } from './types';
import { useBackHandler } from '@hooks';

const ProfileFormScreen = ({ navigation, route }: Props) => {
  const { top, bottom } = useSafeAreaInsets();
  const contentWrapperStyle = { paddingTop: Math.max(top, dimensions[14]) };
  const innerWrapperStyle = { paddingBottom: Math.max(dimensions[10], bottom) };

  const goToMatchPreferencesScreen = () => {
    navigation.navigate('MatchPreferences');
  };

  const processStartHandler = useStartOnboardingHandler();
  useBackHandler();
  return (
    <ScreenFrame>
      <View style={styles.wrapper}>
        <View style={[styles.contentWrapper, contentWrapperStyle]}>
          <View>
            <OutlinedText shadowVariant="lg" variant="h2-pro">
              MY PROFILE
            </OutlinedText>
          </View>
          <View style={[styles.innerWrapper, innerWrapperStyle]}>
            <ProfileProgressBar />
            <ProfileCard
              formFields={route.params.formFields}
              onFormFillComplete={goToMatchPreferencesScreen}
              onFormFillStart={processStartHandler}
            />
          </View>
        </View>
        <WavyBottomSheetHost />
        <KeyboardAccessoryViewHost />
      </View>
    </ScreenFrame>
  );
};

export default ProfileFormScreen;
