import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  InnerShadowView,
  OutlinedText,
  ScreenFrame,
  Stack,
  WavyBottomSheetHost,
} from '@components';
import { ProfileProgressBar } from '../../components';
import { Form } from './components';

import { useMemeSeedsPrefetcher } from '@hooks';
import { useProfileProgress } from '../../hooks';

import styles from './styles';
import { dimensions, innerShadows } from '@foundation';

import { Props } from './types';

const MatchPreferencesScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const contentWrapperStyle = { paddingTop: Math.max(top, dimensions[14]) };

  const shadowAttributes = innerShadows['sm'];
  const shadowOffset = {
    x: shadowAttributes.x,
    y: shadowAttributes.y,
  };

  useMemeSeedsPrefetcher();
  const increaseProgress = useProfileProgress(
    (progress) => progress.increaseProgress
  );
  const submitHandler = () => {
    increaseProgress();
    navigation.navigate('MemeVibe');
  };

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
          <OutlinedText shadowVariant="lg" variant="h2-pro">
            MY PROFILE
          </OutlinedText>
          <Stack gap={dimensions[4]} style={styles.innerWrapper}>
            <ProfileProgressBar />
            <InnerShadowView shadowOffset={shadowOffset} style={styles.card}>
              {/* TODO: Provide initial data after loading it. */}
              <Form onSubmit={submitHandler} />
            </InnerShadowView>
          </Stack>
        </Stack>
        <WavyBottomSheetHost />
      </View>
    </ScreenFrame>
  );
};

export default MatchPreferencesScreen;
