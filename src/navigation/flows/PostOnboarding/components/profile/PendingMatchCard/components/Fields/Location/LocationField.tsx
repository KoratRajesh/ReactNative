import { Divider, LocationIcon, Show, StyledText } from '@components';
import { View } from 'react-native';
import { styles } from './styles';
import type { Props } from './types';
import { colors, dimensions } from '@foundation';
import FastImage from 'react-native-fast-image';

const ICON_FILL_COLOR = '#C8E6F9';
const assetMap = {
  blue: {
    hometown: require('@images/user-profile-edit-screen/hometown.webp'),
  },
  green: {
    hometown: require('@images/match-recommendation-screen/hometown-green.webp'),
  },
};

const LocationField = ({ location, variant, hometown }: Props) => {
  const backgroundStyles = {
    backgroundColor: variant === 'blue' ? colors.paleBlue : colors.darkGreen,
  };
  return (
    <View style={[styles.wrapper, backgroundStyles]}>
      <Show when={!!hometown}>
        <>
          <View style={styles.profession}>
            <FastImage
              source={assetMap[variant]['hometown']}
              style={styles.fieldIcon}
            />
            <View style={styles.professionTextWrapper}>
              <StyledText style={styles.professionTitle} variant="b1-m">
                From
              </StyledText>
              <StyledText style={styles.professionText} variant="h4">
                {hometown}
              </StyledText>
            </View>
          </View>
          <Divider
            color={variant === 'blue' ? colors.blueL2 : colors.tidalGreen}
          />
        </>
      </Show>
      <Show when={!!location}>
        <View style={styles.profession}>
          <LocationIcon
            color={variant === 'blue' ? colors.steelBlue : colors.forestGreen}
            fillColor={variant === 'blue' ? ICON_FILL_COLOR : colors.white}
            size={dimensions[5]}
          />
          <View style={styles.professionTextWrapper}>
            <StyledText style={styles.professionTitle} variant="b1-m">
              Lives in
            </StyledText>
            <StyledText style={styles.professionText} variant="h4">
              {location}
            </StyledText>
          </View>
        </View>
      </Show>
    </View>
  );
};

export default LocationField;
