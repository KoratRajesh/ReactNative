import { View } from 'react-native';
import {
  Experimental_Button as ExperimentalButton,
  ScreenFrame,
  StyledText,
} from '@components';
import { ProfileProgressBar } from '../../components';
import { styles } from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { dimensions } from '@foundation';
import { Image } from 'expo-image';
import { InstagramSection, PhotoPicker } from './components';

const PhotoUploadScreen = () => {
  const { top, bottom } = useSafeAreaInsets();
  // const { isLoading, mutateAsync } = useUserDetailsMutation();
  const contentWrapperStyle = { paddingTop: Math.max(top, dimensions[13]) };
  const buttonWrapperStyle = { paddingBottom: Math.max(bottom, dimensions[6]) };

  return (
    <ScreenFrame>
      <View style={[styles.contentWrapper, contentWrapperStyle]}>
        <ProfileProgressBar />
        <View style={styles.metaText}>
          <StyledText variant="h3">📷 Add photo with your face</StyledText>
          <StyledText variant="b2">
            Add at least 2 photos to continue. You can change these later
          </StyledText>
        </View>
        <View style={styles.innerWrapper}>
          <View style={styles.tagline}>
            <Image
              source={require('@images/Onboarding/ProfEdit.webp')}
              style={styles.taglineImage}
            />
            <StyledText style={styles.text} variant="c1">
              Spice up your profile with a killer pic and score more matches!
            </StyledText>
          </View>
          <PhotoPicker />
          <InstagramSection />
        </View>
        <View style={[styles.buttonWrapper, buttonWrapperStyle]}>
          <ExperimentalButton
            isDisabled
            isLoading
            label={`buttonLabel`}
            onPress={() => console.log('Lol')}
          />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default PhotoUploadScreen;
