import { useRef } from 'react';
import { Pressable, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';

import {
  BaseButton,
  BottomSheet,
  BottomSheetRef,
  InfoIcon,
  StyledText,
} from '@components';
import { colors } from '@foundation';
import { useFetchInitData } from '@hooks';

import styles from './styles';
import { AnalyticsManager, EventEnum } from '@managers';

const PhotoSensitivityInfo = () => {
  const { data: profileVerificationPlaceholder } = useFetchInitData({
    select: (data) => data.profileVerificationPlaceholder,
  });

  const bottomSheetRef = useRef<BottomSheetRef>(null);

  const onPress = () => bottomSheetRef.current?.present();
  const dismissSheet = () => {
    AnalyticsManager.logEvent({
      eventName: 'Photo sensitivity - got it',
      eventType: EventEnum.VerificationScreen,
    });
    bottomSheetRef.current?.dismiss();
  };

  const warningData =
    profileVerificationPlaceholder?.livenessData.photoSensitivityWarning;

  return (
    <>
      <Pressable style={styles.wrapper} onPress={onPress}>
        <View style={styles.title}>
          <FastImage
            source={{ uri: warningData?.brightnessIconUrl ?? '' }}
            style={styles.brightnessIcon}
          />
          <StyledText variant="h4">{warningData?.title ?? ''}</StyledText>
        </View>
        <View style={styles.info}>
          <StyledText style={[{ flex: 1 }, styles.textOnyx]} variant="b2-m">
            {warningData?.subtitle ?? ''}
          </StyledText>
          <View style={styles.infoIcon}>
            <InfoIcon color={colors.primary.yaleBlue} />
          </View>
        </View>
      </Pressable>
      <BottomSheet ref={bottomSheetRef}>
        <View style={styles.bottomSheetWrapper}>
          <FastImage
            source={{ uri: warningData?.dangerIconUrl ?? '' }}
            style={styles.dangerIcon}
          />
          <View style={styles.textWrapper}>
            <StyledText style={styles.textCenter} variant="h3">
              {warningData?.title ?? ''}
            </StyledText>
            <StyledText style={[styles.textCenter, styles.textOnyx]}>
              {warningData?.description ?? ''}
            </StyledText>
          </View>
          <BaseButton label="Ok, Got it" onPress={dismissSheet} />
        </View>
      </BottomSheet>
    </>
  );
};

export default PhotoSensitivityInfo;
