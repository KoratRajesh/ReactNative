import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  BottomSheetHost,
  Divider,
  OutlinedText,
  ShadowView,
  Stack,
} from '@components';
import { ProfileProgressBar } from '../../components';
import { AgeRange, GenderList } from './components';

import styles from './styles';
import { dimensions, innerShadows } from '@foundation';

const MatchPreferencesScreen = () => {
  const { top } = useSafeAreaInsets();
  const contentWrapperStyle = { paddingTop: Math.max(top, dimensions[14]) };

  const shadowAttributes = innerShadows['sm'];
  const shadowOffset = {
    x: shadowAttributes.x,
    y: shadowAttributes.y,
  };

  return (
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
          <ShadowView shadowOffset={shadowOffset} style={styles.card}>
            <Stack gap={dimensions[7]}>
              <Stack gap={dimensions[5]}>
                <OutlinedText
                  shadowVariant="sm"
                  style={styles.cardTitle}
                  variant="h3"
                >
                  I’m looking for . . .
                </OutlinedText>

                <GenderList />
              </Stack>
              <Divider />
              <AgeRange />
            </Stack>
          </ShadowView>
        </Stack>
      </Stack>
      <BottomSheetHost />
    </View>
  );
};

export { MatchPreferencesScreen };
