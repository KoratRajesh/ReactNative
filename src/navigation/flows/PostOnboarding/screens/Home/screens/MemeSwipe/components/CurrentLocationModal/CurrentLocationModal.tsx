import {
  HighlightedText,
  InfoIcon,
  PrimaryButton,
  StyledText,
} from '@components';
import FastImage from '@d11/react-native-fast-image';
import { borderRadii, colors } from '@foundation';
import { useUserDetailsQuery } from '@hooks';
import { EventEnum } from '@managers';
import { useLogMatchLocationEvent } from '@utils/analytics/logMatchLocationEvent';
import { useEffect } from 'react';
import { Pressable, View } from 'react-native';
import styles from './styles';
import { Props } from './types';

const CurrentLocationModal = ({ onDismiss, locationData }: Props) => {
  const { data: userDetails } = useUserDetailsQuery();
  const logMatchLocationEvent = useLogMatchLocationEvent();
  const matchCity = locationData?.matchCity ?? userDetails?.matchCity;
  const title = locationData?.message
    ? `${locationData.message}${matchCity}`
    : matchCity;
  const subTitle = 'Your match location is updated successfully!';
  const buttonLabel = locationData?.message ? 'Contiue' : 'Start swiping';
  useEffect(() => {
    if (!locationData?.message) {
      logMatchLocationEvent(
        EventEnum.MatchLocationConfirmationModal,
        'Appeared'
      );
    }
  }, [logMatchLocationEvent, locationData]);
  useEffect(() => {
    logMatchLocationEvent(EventEnum.CurrentMatchLocationModal, 'Appeared', {
      source: locationData?.source || '',
    });
    //eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.bgWrapper} onPress={onDismiss} />
      <View style={styles.innerWrapper}>
        <View
          style={{
            backgroundColor: colors.primary.blueShadesBlue_10,
            padding: 16,
            alignSelf: 'center',
            borderRadius: borderRadii.full,
          }}
        >
          <FastImage
            resizeMode="contain"
            source={require('@images/common/match-location.webp')}
            style={styles.matchLocation}
          />
        </View>
        <View style={styles.infoView}>
          <HighlightedText
            color={colors.primary.yaleBlue}
            colorVariant="h3"
            coloredWords={matchCity ? [matchCity] : []}
            normalColor={colors.typography.vampireBlack}
            text={title}
            variant="h3"
            style={{
              color: colors.primary.yaleBlue,
              textAlign: 'center',
            }}
          />
          {!locationData?.message ? (
            <StyledText style={{ textAlign: 'center' }}>{subTitle}</StyledText>
          ) : null}
        </View>
        <View style={{ gap: 12 }}>
          <PrimaryButton
            label={buttonLabel}
            size="lg"
            onPress={() => {
              onDismiss();
              if (!locationData?.message) {
                logMatchLocationEvent(
                  EventEnum.CurrentMatchLocationModal,
                  'Clicked'
                );
              }
            }}
          />
          <View
            style={{
              flexDirection: 'row',
              gap: 4,
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <View style={{ transform: [{ rotate: '180deg' }] }}>
              <InfoIcon color={colors.typography.onyx} size={12} />
            </View>
            <StyledText variant="c1-m">You can change it anytime</StyledText>
          </View>
        </View>
      </View>
    </View>
  );
};

export default CurrentLocationModal;
