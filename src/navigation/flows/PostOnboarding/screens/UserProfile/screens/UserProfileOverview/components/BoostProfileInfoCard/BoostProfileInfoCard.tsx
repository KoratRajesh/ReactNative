import { useEffect, useState } from 'react';
import { useProfileBoostQuery, useUserDetailsQuery } from '@hooks';
import { BlurView } from 'expo-blur';
import FastImage from '@d11/react-native-fast-image';
import { Pressable } from 'react-native';
import { PrimaryButton, Show, StyledText } from '@components';
import { AnalyticsManager, EventEnum } from '@managers';
import styles from './styles';
import { colors } from '@foundation';

const BoostProfileInfoCard = ({
  onClickBoost,
  title,
}: {
  onClickBoost: () => void;
  title?: string;
}) => {
  const { data: profileBoostData } = useProfileBoostQuery({});
  const { data: profilePhoto } = useUserDetailsQuery({
    select: (data) => data.userMedia[0].photoUrl,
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
  const timeLeftInMinutes = Math.floor(timeLeft / 1000 / 60);

  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MyProfileScreen,
      eventName: 'Boost Widget Appeared',
    });
  }, []);

  return (
    <BlurView
      experimentalBlurMethod="dimezisBlurView"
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
          source={require('@images/profile-boost/profile-boost-icon.webp')}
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
            : title ?? 'Boost now to get started.'}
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
            <StyledText
              variant="b2-m"
              style={[
                styles.timeLeftText,
                {
                  color: isProfileBoostActive
                    ? colors.typography.vampireBlack
                    : colors.primary.yaleBlue,
                },
              ]}
            >
              {`⌛ ${timeLeftInMinutes}min`}
            </StyledText>
          </Pressable>
        </Show>
      </Pressable>
    </BlurView>
  );
};

export default BoostProfileInfoCard;
