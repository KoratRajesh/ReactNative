import { Divider, IconButton, PlusIcon, Show, StyledText } from '@components';
import { View } from 'react-native';
import { styles } from './styles';
import type { Props } from './types';
import { colors, dimensions } from '@foundation';
import FastImage from '@d11/react-native-fast-image';

const assetMap = {
  blue: {
    hometown: require('@images/user-profile-edit-screen/hometown.webp'),
    location: require('@images/match-recommendation-screen/location-blue.webp'),
  },
  green: {
    location: require('@images/match-recommendation-screen/location-green.webp'),
    hometown: require('@images/match-recommendation-screen/hometown-green.webp'),
  },
};

const LocationField = ({
  location,
  variant,
  hometown,
  showEmptyHometown = false,
  onAddHometown,
  likeSectionButton,
}: Props) => {
  const backgroundStyles = {
    backgroundColor:
      variant === 'blue'
        ? colors.common.white
        : colors.greenShades.matchRecCard,
  };
  return (
    <View style={[styles.wrapper, backgroundStyles]}>
      <Show when={!!hometown || showEmptyHometown}>
        <>
          <View style={styles.topWrapper}>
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
                  {showEmptyHometown ? '-' : hometown}
                </StyledText>
              </View>
              <Show when={showEmptyHometown}>
                <IconButton
                  icon={<PlusIcon size={dimensions[4]} />}
                  size="md"
                  onPress={onAddHometown}
                />
              </Show>
            </View>
            <Show when={!!likeSectionButton}>
              <View>{likeSectionButton}</View>
            </Show>
          </View>
          <Show when={!!location}>
            <Divider
              color={
                variant === 'blue'
                  ? colors.divider.dividerWhiteDiv
                  : colors.background.tidalGreen
              }
            />
          </Show>
        </>
      </Show>
      <Show when={!!location}>
        <View style={styles.profession}>
          <FastImage
            source={assetMap[variant]['location']}
            style={{ height: dimensions[5], aspectRatio: 1 }}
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
