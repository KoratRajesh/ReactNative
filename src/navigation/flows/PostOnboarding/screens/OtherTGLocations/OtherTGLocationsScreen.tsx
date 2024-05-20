import FastImage from 'react-native-fast-image';
import { Modal, View } from 'react-native';

import {
  ArrowIcon,
  BaseButton,
  Divider,
  LoadingModal,
  ScreenFrame,
  Show,
  StyledText,
  TextButton,
} from '@components';
import { colors, dimensions } from '@foundation';

import styles from './styles';
import type { Props } from './types';
import { useMatchLocationMutation } from '@hooks';
import { UserInfoStorageKeys, primitiveStorage } from '@storage';
import { useCallback, useEffect, useState } from 'react';
import { useIsFocused } from '@react-navigation/native';
import { AnalyticsManager, EventEnum } from '@managers';

const OtherTGLocationsScreen = ({ navigation, route }: Props) => {
  const [isLoading, setIsLoading] = useState(false);
  const { mutate } = useMatchLocationMutation({
    onSuccess: () => {
      setIsLoading(false);
      onPressSubmit();
    },
  });
  const onPressSubmit = () => {
    AnalyticsManager.logEvent({
      eventName: 'Get me in',
      eventType: EventEnum.LocationOtherCityScreen,
    });
    navigation.replace('Home', { screen: 'MemeSwipe' });
  };
  const onPressLocation = useCallback(() => {
    setIsLoading(true);
    const lat = primitiveStorage.getNumber(UserInfoStorageKeys.LocationLat);
    const lon = primitiveStorage.getNumber(UserInfoStorageKeys.LocationLon);
    if (!lat || !lon) {
      return;
    }
    mutate({
      payload: {
        location_lat: lat,
        location_lon: lon,
      },
    });
  }, [mutate]);

  const isFocused = useIsFocused();

  useEffect(() => {
    AnalyticsManager.logEvent({
      eventName: 'Appeared',
      eventType: EventEnum.LocationOtherCityScreen,
    });
  }, []);

  return (
    <ScreenFrame>
      <View style={styles.wrapper}>
        <View style={styles.innerWrapper}>
          <View style={styles.section}>
            <FastImage
              source={require('@images/location-permission-screen/location.webp')}
              style={styles.locationIcon}
            />
            <View style={{ alignSelf: 'center' }}>
              <StyledText variant="h2">
                You are in{' '}
                <StyledText
                  style={{ color: colors._newColors.primary.yaleBlue }}
                  variant="h2"
                >
                  {route.params.userRegion.currentCity}
                </StyledText>
              </StyledText>
            </View>
          </View>
          <Divider color={colors._newColors.divider.dividerWhiteDiv} />
          <View style={styles.section}>
            <StyledText style={{ textAlign: 'center' }} variant="h4">
              {route.params.locationPromptMeta.header.split(' ').map((word) => {
                const isColoredText =
                  route.params.locationPromptMeta.highlightWordsHeader.includes(
                    word
                  );
                return (
                  <StyledText
                    key={word}
                    variant="h3"
                    style={{
                      color: isColoredText
                        ? colors._newColors.primary.yaleBlue
                        : colors._newColors.typography.vampireBlack,
                    }}
                  >
                    {word}{' '}
                  </StyledText>
                );
              })}
            </StyledText>
            <Show when={route.params.locationPromptMeta.body.length > 0}>
              <StyledText style={styles.body} variant="b2-m">
                {route.params.locationPromptMeta.body}
              </StyledText>
            </Show>
          </View>
          <BaseButton label="Continue" onPress={onPressSubmit} />
          <Show when={route.params.locationPromptMeta.canDenyMatchLocation}>
            <TextButton
              label="No, show matches near me"
              icon={
                <ArrowIcon
                  color={colors._newColors.primary.yaleBlue}
                  size={dimensions[3]}
                />
              }
              onPress={onPressLocation}
            />
          </Show>
        </View>
      </View>
      <Modal
        transparent
        animationType="fade"
        visible={isLoading ? isFocused : false}
      >
        <LoadingModal />
      </Modal>
    </ScreenFrame>
  );
};

export default OtherTGLocationsScreen;
