import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { OutlinedText, ScreenFrame, WavyBottomSheetHost } from '@components';
import { ProfileProgressBar } from '../../components';
import { Form } from './components';

import { useProfileProgress } from '../../hooks';

import styles from './styles';
import { dimensions } from '@foundation';

import type { Props } from './types';

const MatchPreferencesScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[14]) };

  const increaseProgress = useProfileProgress(
    (progress) => progress.increaseProgress
  );
  const submitHandler = () => {
    increaseProgress();
    navigation.navigate('MemeVibe');
  };

  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyle]}>
        <OutlinedText shadowVariant="lg" variant="h2-pro">
          MY PROFILE
        </OutlinedText>
        <View style={styles.innerWrapper}>
          <ProfileProgressBar />
          <Form onSubmit={submitHandler} />
        </View>
        <WavyBottomSheetHost />
      </View>
    </ScreenFrame>
  );
};

export default MatchPreferencesScreen;
