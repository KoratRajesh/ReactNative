import { ScrollView, View } from 'react-native';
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

import { useProfileProgress } from '../../hooks';

import styles from './styles';
import { dimensions } from '@foundation';

import { Props } from './types';

const MemeVibeScreen = ({ navigation }: Props) => {
  const { bottom, top } = useSafeAreaInsets();
  const wrapperStyle = { paddingBottom: Math.max(bottom, dimensions[6]) };
  const contentWrapperStyle = { paddingTop: Math.max(top, dimensions[14]) };

  const increaseProgress = useProfileProgress(
    (progress) => progress.increaseProgress
  );
  const submitHandler = () => {
    increaseProgress();
    navigation.navigate('Permissions');
  };

  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyle]}>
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
            <InnerShadowView style={styles.card}>
              <ScrollView contentContainerStyle={styles.cardList}>
                <Form onSubmit={submitHandler} />
              </ScrollView>
            </InnerShadowView>
          </Stack>
        </Stack>
        <WavyBottomSheetHost />
      </View>
    </ScreenFrame>
  );
};

export default MemeVibeScreen;
