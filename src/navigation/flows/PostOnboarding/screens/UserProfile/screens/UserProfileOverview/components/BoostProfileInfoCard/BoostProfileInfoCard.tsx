import { ClockIcon, PrimaryButton, Show, StyledText } from '@components';
import { useProfileBoostQuery, useUserDetailsQuery } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { RefObject, useEffect, useState } from 'react';

import FastImage from '@d11/react-native-fast-image';
import { colors } from '@foundation';
import { BlurView } from 'expo-blur';
import { Pressable, View } from 'react-native';
import styles from './styles';

const BoostProfileInfoCard = ({
  onClickBoost,
  title,
  blurTarget,
}: {
  onClickBoost: () => void;
  title?: string;
  blurTarget?: RefObject<View | null>;
}) => {
  const { data: profileBoostData } = useProfileBoostQuery({});
  const { data: profilePhoto } = useUserDetailsQuery({
    select: (data) => data.userMedia[0]?.photoUrl,
  });
  const isProfileBoostActive = profileBoostData
    ? profileBoostData.profileBoostEndTs > Date.now()
    : false;
  const [timeLeft, setTimeLeft] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      if (profileBoostData?.profileBoostEndTs && isProfileBoostActive) {
        setTimeLeft(profileBoostData?.profileBoostEndTs - Date.now());
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [isProfileBoostActive, profileBoostData]);
  (profileBoostData && profileBoostData.profileBoostEndTs - Date.now()) ?? 0;
  const timeLeftInHours = Math.floor(timeLeft / 1000 / 60 / 60);
  const timeLeftInMinutes = Math.floor((timeLeft / 1000 / 60) % 60);

  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MyProfileScreen,
      eventName: 'Boost Widget Appeared',
    });
  }, []);

  return (
    <BlurView
      blurMethod="dimezisBlurView"
      blurTarget={blurTarget}
      style={styles.blurViewWrap}
    >
      <Pressable
        style={[
          styles.cardWrap,
          {
            backgroundColor: isProfileBoostActive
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
              borderColor: isProfileBoostActive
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
              color: isProfileBoostActive
                ? colors.typography.onyx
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
              variant="green"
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
    </BlurView>
  );
};

export default BoostProfileInfoCard;
