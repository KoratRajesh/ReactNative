import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  OutlinedText,
  ScreenFrame,
  Stack,
  WavyBottomSheetHost,
} from '@components';
import { KeyboardAccessoryViewHost, ProfileCard } from './components';
import { ProfileProgressBar } from '../../components';

import { useStartOnboardingHandler } from '../../providers';

import styles from './styles';
import { dimensions } from '@foundation';

import { Props } from './types';

const ProfileFormScreen = ({ navigation, route }: Props) => {
  const { top, bottom } = useSafeAreaInsets();
  const contentWrapperStyle = { paddingTop: Math.max(top, dimensions[14]) };
  const innerWrapperStyle = {
    ...styles.innerWrapper,
    paddingBottom: Math.max(dimensions[10], bottom),
  };

  const goToMatchPreferencesScreen = () => {
    navigation.navigate('MatchPreferences');
  };

  const processStartHandler = useStartOnboardingHandler();

  return (
    <ScreenFrame>
      <View style={styles.wrapper}>
        <Stack
          gap={dimensions[5]}
          style={{
            ...contentWrapperStyle,
            ...styles.contentWrapper,
          }}
        >
          <View>
            <OutlinedText shadowVariant="lg" variant="h2-pro">
              MY PROFILE
            </OutlinedText>
          </View>
          <Stack gap={dimensions[4]} style={innerWrapperStyle}>
            <ProfileProgressBar />
            <ProfileCard
              formFields={route.params.formFields}
              onFormFillComplete={goToMatchPreferencesScreen}
              onFormFillStart={processStartHandler}
            />
          </Stack>
        </Stack>
        <WavyBottomSheetHost />
        <KeyboardAccessoryViewHost />
      </View>
    </ScreenFrame>
  );
};

export default ProfileFormScreen;
