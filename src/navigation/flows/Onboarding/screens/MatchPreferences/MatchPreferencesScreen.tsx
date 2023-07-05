import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { OutlinedText, ScreenFrame, WavyBottomSheetHost } from '@components';
import { ProfileProgressBar } from '../../components';
import { Form } from './components';

import { useProfileProgress } from '../../hooks';

import styles from './styles';
import { dimensions } from '@foundation';

import type { Props } from './types';
import { useOnboardingStatus, useUserDetailsQuery } from '@hooks';
import { useFinishOnboardingHandler } from '../../providers';

const MatchPreferencesScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const { data } = useUserDetailsQuery();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[14]) };
  const { isWhitelistedUser } = useOnboardingStatus();
  const finishOnboarding = useFinishOnboardingHandler();
  const increaseProgress = useProfileProgress(
    (progress) => progress.increaseProgress
  );
  const submitHandler = () => {
    increaseProgress();
    //TODO add conditional onboarding
    if (isWhitelistedUser) {
      navigation.navigate('MemeVibe');
    } else {
      finishOnboarding();
    }
  };

  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyle]}>
        <OutlinedText shadowVariant="lg" variant="h2-pro">
          MY PROFILE
        </OutlinedText>
        <View style={styles.innerWrapper}>
          <ProfileProgressBar />
          <Form
            initialSelectedGenders={
              data &&
              data.firstName &&
              data.firstName.length > 0 &&
              data.matchWithGenders
                ? data.matchWithGenders
                : []
            }
            onSubmit={submitHandler}
          />
        </View>
        <WavyBottomSheetHost />
      </View>
    </ScreenFrame>
  );
};

export default MatchPreferencesScreen;
