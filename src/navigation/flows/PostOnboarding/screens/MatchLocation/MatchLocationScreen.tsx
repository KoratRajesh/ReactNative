import {
  BackWithShaftIcon,
  OutlinedText,
  PrimaryButton,
  ScreenFrame,
  StyledText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Props } from './types';
import { View } from 'react-native';
import styles from './styles';
import { LinearGradient } from 'expo-linear-gradient';
import FastImage from '@d11/react-native-fast-image';

const MatchLocationScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingTop: Math.max(dimensions[12], top),
  };

  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyle]}>
        <View style={styles.headerRow}>
          <TopNavIconButton
            icon={<BackWithShaftIcon size={dimensions[5]} />}
            size="md"
            onPress={navigateToPrevScreen}
          />
          <OutlinedText variant="h2-pro">Match location</OutlinedText>
        </View>
        <View style={styles.infoWrap}>
          <FastImage
            resizeMode="center"
            source={require('@assets/images/match-location/match-location.webp')}
            style={styles.matchLocationImage}
          />
          <View style={styles.infoTextWrap}>
            <StyledText variant="h2">Banglore, KA, IN</StyledText>
            <StyledText style={{ color: colors.typography.onyx }}>
              Your current match location
            </StyledText>
          </View>
        </View>
        <TravelPass />
      </View>
    </ScreenFrame>
  );
};

const TravelPass = () => {
  return (
    <View style={styles.travelPassWrap}>
      <View style={styles.travelPassHeader}>
        <StyledText style={styles.topTag} variant="c1-m">
          INTRODUCING TRAVEL PASS
        </StyledText>
      </View>
      <FastImage
        resizeMode="cover"
        source={require('@assets/images/match-location/travel-pass-star-bg.webp')}
        style={styles.bgGradient}
      />
      <View style={styles.travelPassContentWrap}>
        <StyledText>TRAVEL WITH SCHMOOZE</StyledText>
        <LinearGradient
          colors={['#0D1B1C', '#084E5B']}
          style={styles.bgGradient}
        />
        <StyledText>
          Change location to discover matches beyond your city
        </StyledText>
        <PrimaryButton label="Use Travel pass" size="md" variant="white" />
      </View>
    </View>
  );
};

export default MatchLocationScreen;
