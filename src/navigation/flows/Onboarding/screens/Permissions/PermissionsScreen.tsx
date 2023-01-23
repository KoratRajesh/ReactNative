import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  Button,
  OutlinedText,
  ScreenFrame,
  ShadowView,
  StyledText,
} from '@components';
import { LocationTile, NotificationsTile } from './components';

import styles from './styles';
import { dimensions } from '@foundation';

const PermissionsScreen = () => {
  const { bottom } = useSafeAreaInsets();
  const wrapperStyle = { paddingBottom: Math.max(bottom, dimensions[6]) };

  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyle]}>
        <OutlinedText shadowVariant="lg" style={styles.title} variant="h2-pro">
          Get the most out of{'\n'}Schmooze
        </OutlinedText>
        <StyledText style={styles.description} variant="b1-m">
          Allow access to your data to help Schmooze provide a tailored
          experience
        </StyledText>

        {/* Wrapper to occupy the remaining screen space */}
        <View style={styles.innerWrapper}>
          <ShadowView style={styles.card}>
            <NotificationsTile />
            <View style={styles.divider} />
            <LocationTile />
          </ShadowView>

          <Button
            colorScheme="green"
            label="Start Schmoozing"
            variant="primary"
          />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default PermissionsScreen;
