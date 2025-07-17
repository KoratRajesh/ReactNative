import { View, Pressable } from 'react-native';
import styles from './styles';
import { Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';
import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ComplimentStrokeIcon,
  PrimaryButton,
  StyledText,
  UptrendIcon,
} from '@components';
import { colors, dimensions } from '@foundation';
import { useFetchAvailableItems, useFetchInitData } from '@hooks';

const gradientColors = [
  'rgba(0, 0, 0, 0)',
  'rgba(0, 0, 0, 0.7)',
  'rgba(0, 0, 0, 1)',
] as const;

const PopularProfileModal = ({
  onPressCompliment,
  onPressSupervibe,
  uri,
  name,
  onDismiss,
  userId,
}: Props) => {
  const { data: config } = useFetchInitData({
    select: (data) => data.userAppConfig,
    notifyOnChangeProps: ['data'],
  });
  const haveFreeCompliment = config?.isFreeComplimentAvailable ?? false;
  const { data: availableItems } = useFetchAvailableItems();
  const totalCompliments = availableItems?.itemsAvailable?.compliment ?? 0;
  const totalSuperlikes = availableItems?.itemsAvailable?.superlike ?? 0;

  const onActionButtonPress = (action: 'superlike' | 'compliment') => {
    const has_balance =
      action === 'superlike' ? totalSuperlikes > 0 : totalCompliments > 0;
    AnalyticsManager.logEvent({
      eventType: EventEnum.PopularProfile,
      eventName: action,
      properties: { userId, has_balance },
    });

    if (action === 'superlike') {
      onPressSupervibe();
    } else {
      onPressCompliment();
    }
  };

  const onPressFreeCompliment = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.PopularProfile, //Popular profile
      eventName: 'Free compliments',
      properties: { userId },
    });
    onPressCompliment();
  };

  const title = haveFreeCompliment
    ? `You’ve got free compliment today`
    : `${name} is getting lot of attention`;
  const subTitle = haveFreeCompliment
    ? `Use your charm and win them over`
    : `Stand out amongst 100s of matches`;

  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.bgWrapper} onPress={onDismiss} />
      <View style={styles.innerWrapper}>
        <View>
          <FastImage
            resizeMode="cover"
            source={{ uri: uri }}
            style={styles.profileImage}
          />
          <View style={styles.popularTagWrap}>
            <UptrendIcon
              color={colors.background.tidalGreen}
              size={16}
              strokeWidth={2}
            />
            <StyledText
              style={{ color: colors.background.tidalGreen }}
              variant="b2-m"
            >
              Popular
            </StyledText>
          </View>
          <View style={styles.infoView}>
            <LinearGradient colors={gradientColors} style={styles.gradient} />
            <StyledText
              style={{ color: colors.common.white, textAlign: 'center' }}
              variant="h2"
            >
              {title}
            </StyledText>
            <StyledText
              variant="b2"
              style={{
                color: colors.typography.tDisabled,
                textAlign: 'center',
              }}
            >
              {subTitle}
            </StyledText>
          </View>
        </View>
        <View
          style={{
            paddingHorizontal: 16,
            paddingTop: 12,
            paddingBottom: haveFreeCompliment ? 20 : 16,
            gap: dimensions[3],
          }}
        >
          {haveFreeCompliment ? (
            <PrimaryButton
              icon={<ComplimentStrokeIcon />}
              label="Use free Compliment"
              size="lg"
              onPress={onPressFreeCompliment}
            />
          ) : (
            <>
              <PrimaryButton
                icon={<ComplimentStrokeIcon />}
                label="Send Compliment"
                size="lg"
                onPress={() => onActionButtonPress('compliment')}
              />
              <Pressable
                style={{
                  gap: dimensions[2],
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: dimensions[10],
                }}
                onPress={() => onActionButtonPress('superlike')}
              >
                <FastImage
                  source={require('@assets/images/match-recommendation-screen/supervibe.webp')}
                  style={styles.supervibeIcon}
                />
                <StyledText style={{ color: colors.primary.blueShadesBlue_6 }}>
                  Send Supervibe
                </StyledText>
              </Pressable>
            </>
          )}
        </View>
      </View>
    </View>
  );
};

export default PopularProfileModal;
