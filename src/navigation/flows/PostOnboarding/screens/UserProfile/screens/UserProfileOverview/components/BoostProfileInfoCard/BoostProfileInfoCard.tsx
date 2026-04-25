import { ClockIcon, PrimaryButton, Show, StyledText } from '@components';
import { useProfileBoostQuery, useUserDetailsQuery } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { memo, useCallback, useEffect, useState } from 'react';

import FastImage from '@d11/react-native-fast-image';
import { colors } from '@foundation';
import { BlurView } from 'expo-blur';
import { Pressable, View } from 'react-native';
import styles from './styles';

const BoostProfileInfoCard = memo(
  ({
    onClickBoost,
    title,
    theme,
    isShowBlurBg = true,
    isWithoutWrap = false,
  }: {
    onClickBoost: () => void;
    title?: string;
    theme: 'dark' | 'light';
    isShowBlurBg?: boolean;
    isWithoutWrap?: boolean;
  }) => {
    const { data: profileBoostData } = useProfileBoostQuery({});
    const { data: profilePhoto } = useUserDetailsQuery({
      select: (data) => data.userMedia[0]?.photoUrl,
    });
    const isProfileBoostActive = profileBoostData
      ? profileBoostData.profileBoostEndTs > Date.now()
      : false;

    const calculateTimeLeft = useCallback(() => {
      if (profileBoostData?.profileBoostEndTs) {
        return Math.max(0, profileBoostData.profileBoostEndTs - Date.now());
      }
      return 0;
    }, [profileBoostData?.profileBoostEndTs]);

    const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

    useEffect(() => {
      setTimeLeft(calculateTimeLeft());
    }, [calculateTimeLeft, profileBoostData?.profileBoostEndTs]);

    useEffect(() => {
      const interval = setInterval(() => {
        if (profileBoostData?.profileBoostEndTs && isProfileBoostActive) {
          setTimeLeft(calculateTimeLeft());
        }
      }, 1000);
      return () => clearInterval(interval);
    }, [
      calculateTimeLeft,
      isProfileBoostActive,
      profileBoostData?.profileBoostEndTs,
    ]);

    const timeLeftInHours = Math.floor(timeLeft / 1000 / 60 / 60);
    const timeLeftInMinutes = Math.floor((timeLeft / 1000 / 60) % 60);

    useEffect(() => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.MyProfileScreen,
        eventName: 'Boost Widget Appeared',
      });
    }, []);

    const showWhiteBg = isProfileBoostActive || theme === 'light';

    const boostInfoCard = (
      <Pressable
        style={[
          styles.cardWrap,
          {
            backgroundColor: showWhiteBg
              ? colors.common.white
              : colors.primary.blueShadesBlue_0,
          },
        ]}
        onPress={onClickBoost}
      >
        <FastImage source={{ uri: profilePhoto }} style={styles.profilePhoto} />
        <FastImage
          source={require('@images/common/boost.webp')}
          style={[
            styles.boostIcon,
            {
              borderColor: showWhiteBg
                ? colors.common.white
                : colors.primary.blueShadesBlue_0,
            },
          ]}
        />
        <StyledText
          variant="b2-m"
          style={[
            styles.infoText,
            {
              color: showWhiteBg
                ? isProfileBoostActive
                  ? colors.typography.onyx
                  : colors.typography.vampireBlack
                : colors.background.arcticBlue,
            },
          ]}
        >
          {isProfileBoostActive
            ? 'Profile Boost activated'
            : title ?? 'Boost now to get started'}
        </StyledText>
        <Show
          when={isProfileBoostActive}
          fallback={
            <PrimaryButton
              borderWidth={0}
              label="Boost now"
              size="m2"
              variant={theme === 'light' ? 'blue' : 'green'}
              onPress={onClickBoost}
            />
          }
        >
          <Pressable
            style={[
              styles.timeLeft,
              {
                borderColor: isProfileBoostActive
                  ? colors.greenShades.matchRecCard
                  : colors.background.tidalGreen,
                backgroundColor: isProfileBoostActive
                  ? colors.greenShades.gShadesGreen_10
                  : colors.background.tidalGreen,
              },
            ]}
            onPress={onClickBoost}
          >
            <ClockIcon
              color={colors.greenShades.gShadesGreen_3}
              isWithGradient={false}
              size={16}
            />
            <StyledText
              style={{ color: colors.greenShades.gShadesGreen_3 }}
              variant="b2-m"
            >
              {timeLeftInHours > 0 ? `${timeLeftInHours} hr ` : ''}{' '}
              {`${timeLeftInMinutes} min`}
            </StyledText>
          </Pressable>
        </Show>
      </Pressable>
    );

    return isShowBlurBg ? (
      <BlurView
        experimentalBlurMethod="dimezisBlurView"
        style={styles.blurViewWrap}
      >
        {boostInfoCard}
      </BlurView>
    ) : isWithoutWrap ? (
      boostInfoCard
    ) : (
      <View style={styles.withOutBlurView}>{boostInfoCard}</View>
    );
  }
);

export default BoostProfileInfoCard;
