import { useEffect, useState } from 'react';
import { useProfileBoostQuery, useUserDetailsQuery } from '@hooks';

import { BlurView } from 'expo-blur';
import FastImage from '@d11/react-native-fast-image';
import { Pressable } from 'react-native';
import { StyledText } from '@components';
import { colors } from '@foundation';
import { AnalyticsManager, EventEnum } from '@managers';

const BoostProfileInfoCard = ({
  onClickBoost,
}: {
  onClickBoost: () => void;
}) => {
  const { data: profileBoostData } = useProfileBoostQuery({});
  const { data: profilePhoto } = useUserDetailsQuery({
    select: (data) => data.userMedia[0].photoUrl,
  });
  const isProfileBoostActive =
    profileBoostData && profileBoostData.profileBoostEndTs > Date.now();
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
      style={{
        left: 0,
        right: 0,
        bottom: 0,
        position: 'absolute',
        paddingHorizontal: 16,
        paddingVertical: 16,
      }}
    >
      <Pressable
        style={{
          flexDirection: 'row',
          backgroundColor: colors.primary.blueShadesBlue_0,
          padding: 16,
          alignItems: 'center',
          flex: 1,
          borderRadius: 16,
        }}
        onPress={onClickBoost}
      >
        <FastImage
          source={{ uri: profilePhoto }}
          style={{
            height: 40,
            width: 40,
            borderRadius: 20,
          }}
        />
        <FastImage
          source={require('@images/profile-boost/profile-boost-icon.webp')}
          style={{
            height: 40,
            width: 40,
            borderWidth: 1.2,
            left: -8,
            borderColor: colors.primary.blueShadesBlue_0,
          }}
        />
        <StyledText
          variant="b2-m"
          style={{
            flex: 1,
            color: colors.background.arcticBlue,
          }}
        >
          {isProfileBoostActive
            ? 'Profile Boost activated'
            : 'Boost now to get started.'}
        </StyledText>

        <Pressable
          style={{
            backgroundColor: colors.background.tidalGreen,
            borderRadius: 16,
          }}
          onPress={onClickBoost}
        >
          <StyledText
            variant="b2-m"
            style={{
              color: colors.primary.yaleBlue,
              paddingHorizontal: 8,
              paddingVertical: 4,
            }}
          >
            {isProfileBoostActive ? `⌛ ${timeLeftInMinutes}m` : 'Boost now'}
          </StyledText>
        </Pressable>
      </Pressable>
    </BlurView>
  );
};

export default BoostProfileInfoCard;
