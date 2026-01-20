import {
  ArrowIcon,
  BottomSheet,
  BottomSheetRef,
  Divider,
  IconButton,
  PlusIcon,
  Show,
  StyledText,
} from '@components';
import FastImage from '@d11/react-native-fast-image';
import { colors, dimensions } from '@foundation';
import { useFetchAvailableItems } from '@hooks';
import { useRef } from 'react';
import { Pressable, View } from 'react-native';
import { styles } from './styles';
import type { Props } from './types';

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
  onTryTravelPass,
  userName = '',
  isUsingTravelPass,
  travelPassLocation,
}: Props) => {
  const onPressTryTravelPass = () => {
    matchLocationBottomSheetRef.current?.dismiss();
    onTryTravelPass?.();
  };
  const { data: availableItems } = useFetchAvailableItems();
  const backgroundStyles = {
    backgroundColor:
      variant === 'blue'
        ? colors.common.white
        : colors.greenShades.matchRecCard,
  };

  const matchLocationBottomSheetRef = useRef<BottomSheetRef>(null);
  const onPressTravelPass = () => {
    matchLocationBottomSheetRef.current?.present();
  };

  // Check if user has a valid travel pass (either not expired or available)
  const expiresAt = availableItems?.itemsExpireAt?.travelPass;
  const available = availableItems?.itemsAvailable?.travelPass ?? 0;
  const isHaveTravelPass = expiresAt ? expiresAt > Date.now() : available > 0;

  return (
    <>
      <View style={[styles.wrapper, backgroundStyles]}>
        {!!isUsingTravelPass && (
          <Pressable
            style={[
              styles.travelPass,
              {
                backgroundColor:
                  variant === 'blue'
                    ? colors.primary.blueShadesBlue_10
                    : colors.greenShades.gShadesGreen_10,
              },
            ]}
            onPress={onPressTravelPass}
          >
            <FastImage
              source={require('@images/match-location/travel-pass-icon.webp')}
              style={{ height: 32, aspectRatio: 1 }}
            />
            <View style={{ gap: 4 }}>
              <StyledText style={{ color: colors.typography.onyx }}>
                Using Travel Pass
              </StyledText>
              <StyledText variant="h4">{travelPassLocation}</StyledText>
            </View>
          </Pressable>
        )}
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
                    Hometown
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
      <BottomSheet ref={matchLocationBottomSheetRef}>
        <View style={styles.bottomSheetContent}>
          <FastImage
            resizeMode="contain"
            source={require('@images/match-location/travel-pass-green.webp')}
            style={styles.travelPassWrap}
          />
          <StyledText style={{ textAlign: 'center' }}>
            {`${userName} is using Travel pass in ${travelPassLocation}. Lives in ${location}`}
          </StyledText>
          <Show when={!isHaveTravelPass}>
            <Pressable
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
                paddingBottom: dimensions[6],
              }}
              onPress={onPressTryTravelPass}
            >
              <StyledText style={styles.tryTravelPass}>
                Try Travel pass
              </StyledText>
              <ArrowIcon
                color={colors.primary.yaleBlue}
                size={14}
                strokeWidth={2.2}
              />
            </Pressable>
          </Show>
        </View>
      </BottomSheet>
    </>
  );
};

export default LocationField;
