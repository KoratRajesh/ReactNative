import {
  BaseButton,
  LocationIcon,
  ScreenFrame,
  Show,
  StyledText,
} from '@components';
import { colors } from '@foundation';
import FastImage from 'react-native-fast-image';
import { View } from 'react-native';
import styles from './styles';
import type { Props } from './types';

const ICON_FILL_COLOR = '#C8E6F9';
const OtherTGLocationsScreen = ({ navigation, route }: Props) => {
  return (
    <ScreenFrame>
      <View style={styles.header}>
        <FastImage
          source={require('@images/location-permission-screen/location.webp')}
          style={styles.locationIcon}
        />
        <StyledText variant="h2">
          You are in{' '}
          <StyledText style={styles.cityText} variant="h2">
            {route.params.userRegion.currentCity}
          </StyledText>
        </StyledText>
        <Show when={route.params.userRegion.case == 'TG_TO_NON_TG'}>
          <StyledText>Schmooze is not yet live in your city</StyledText>
        </Show>
      </View>
      <View style={{ flex: 1 }}>
        <FastImage
          resizeMode="cover"
          source={require('@images/location-permission-screen/locationblur.webp')}
          style={styles.locationBlurImage}
        />
        <View style={styles.footerCard}>
          <StyledText variant="h4">
            {route.params.userRegion.case !== 'TG_TO_NON_TG'
              ? `We will show you people from your city`
              : `We will continue showing you people from`}
          </StyledText>
          <View style={styles.footerLocationWrapper}>
            <LocationIcon
              color={colors.steelBlue}
              fillColor={ICON_FILL_COLOR}
            />
            <StyledText style={styles.cityText} variant="h3">
              {route.params.userRegion.matchCity}
            </StyledText>
          </View>
          <View style={styles.buttonWrapper}>
            <BaseButton
              label="Okay, got it"
              onPress={() =>
                navigation.navigate('Home', { screen: 'MemeSwipe' })
              }
            />
          </View>
        </View>
      </View>
    </ScreenFrame>
  );
};

export default OtherTGLocationsScreen;
