import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ScreenFrame, StyledText, WavyBottomSheetHost } from '@components';
import { ProfileProgressBar } from '../../components';
import { Form } from './components';

import { useProfileProgress } from '../../hooks';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { Props } from './types';
import { useUserDetailsQuery } from '@hooks';

const MatchPreferencesScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const { data } = useUserDetailsQuery();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[14]) };

  const increaseProgress = useProfileProgress(
    (progress) => progress.increaseProgress
  );
  const submitHandler = () => {
    increaseProgress();
    //TODO add conditional onboarding

    navigation.navigate('MemeVibeInit');
  };

  return (
    <ScreenFrame screenName="Onboarding">
      <View style={[styles.wrapper, wrapperStyle]}>
        <View style={styles.innerWrapper}>
          <View style={{ marginBottom: 12 }}>
            <ProfileProgressBar progress={8} />
          </View>
          <View style={{ gap: dimensions[2] }}>
            <StyledText variant="h3">💃🏼 Who would you like to date?</StyledText>
            <StyledText style={{ color: colors.onyxBlue }} variant="b2-m">
              You can select multiple and change these later
            </StyledText>
          </View>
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
