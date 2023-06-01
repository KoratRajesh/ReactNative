import { ScreenFrame, StyledText } from '@components';
import { View } from 'react-native';
import { ProfileProgressBar } from '../../components';
import { styles } from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { dimensions } from '@foundation';

const AgeFormScreen = () => {
  const { top } = useSafeAreaInsets();
  const contentWrapperStyle = { paddingTop: Math.max(top, dimensions[13]) };

  return (
    <ScreenFrame>
      <View style={[styles.contentWrapper, contentWrapperStyle]}>
        <ProfileProgressBar />
        <View style={styles.metaText}>
          <StyledText variant="h3">🎂 When is your birthday</StyledText>
          <StyledText variant="b2">We use it to show your age</StyledText>
        </View>
      </View>
    </ScreenFrame>
  );
};

export default AgeFormScreen;
