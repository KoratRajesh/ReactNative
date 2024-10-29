import { colors, dimensions, gradients } from '@foundation';
import { LinearGradient } from 'expo-linear-gradient';
import { View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import styles from './styles';
import {
  BackWithShaftIcon,
  SearchIcon,
  StyledText,
  TopNavOutlinedButton,
} from '@components';
import FastImage from 'react-native-fast-image';

const Header = () => {
  const { top } = useSafeAreaInsets();
  const wrapperStyles: ViewStyle = {
    paddingTop: Math.max(top, 48),
  };

  return (
    <LinearGradient
      colors={gradients.extraDarkBlue}
      style={[styles.wrapper, wrapperStyles]}
    >
      <TopNavOutlinedButton
        icon={
          <BackWithShaftIcon
            color={colors.common.white}
            size={dimensions[3.5]}
          />
        }
      />
      <View style={styles.innerHeader}>
        <FastImage
          resizeMode="contain"
          source={require('@assets/images/customer-support/cs-faq-logo.webp')}
          style={styles.logo}
        />
        <StyledText style={styles.title} variant="h3">
          How can we help you?
        </StyledText>
        <View style={styles.searchContainer}>
          <View style={styles.searchbar}>
            <StyledText style={styles.searchText} variant="b1">
              Describe your issue clearly
            </StyledText>
            <SearchIcon
              color={colors.typography.blueDisabled}
              size={dimensions[4]}
            />
          </View>
        </View>
      </View>
    </LinearGradient>
  );
};

export default Header;
