import { AnalyticsManager, EventEnum } from '@managers';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { BaseButton, EditIcon, StyledText } from '@components';
import { borderRadii, colors, dimensions } from '@foundation';
import {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import { useEffect, useRef } from 'react';

import FastImage from '@d11/react-native-fast-image';
import { ProfileProgressRing } from '../../UserProfile/screens/UserProfileOverview/components/Avatar';
import { convertBase100ToHex } from '@utils';
import { useUserDetailsQuery } from '@hooks';

const EditProfileHiddenIntervention = ({
  onClose,
  onPressCompleteProfile,
}: {
  onClose: () => void;
  onPressCompleteProfile: () => void;
}) => {
  const onPressButton = () => {
    onPressCompleteProfile();
  };
  const { data: userData } = useUserDetailsQuery({
    select: (data) => ({
      profileCompletionPercentage: data.profileCompletionPercentage,
      userMedia: data.userMedia,
      flowName: data.flowName,
    }),
  });
  const collapseProgress = useSharedValue(0);

  const sentEventRef = useRef(false);

  useEffect(() => {
    if (sentEventRef.current) return;
    sentEventRef.current = true;
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfileInterventionPrompt,
      eventName: 'Opened',
      properties: {
        onboarding_mode: userData?.flowName || '',
      },
    });
  }, [userData?.flowName]);

  const imageWrapperStyle = useAnimatedStyle(() => {
    return {
      padding: interpolate(
        collapseProgress.value,
        [0, 1],
        [dimensions[1.5], dimensions[0.5]]
      ),
      width: interpolate(
        collapseProgress.value,
        [0, 1],
        [dimensions[23], dimensions[8]]
      ),
    };
  });
  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.outerWrapper} onPress={onClose} />
      <View
        style={{
          backgroundColor: colors.common.white,
          borderRadius: dimensions[5],
          padding: dimensions[4],
          position: 'absolute',
          bottom: 40,
          width: '100%',
          alignItems: 'center',
          gap: dimensions[2],
          alignContent: 'center',
        }}
      >
        <Animated.View style={[styles.imageWrapper, imageWrapperStyle]}>
          <FastImage
            style={styles.image}
            source={{
              uri:
                (userData && userData.userMedia.length > 0
                  ? userData.userMedia[0].photoUrl
                  : '') ?? '',
            }}
          />
          <ProfileProgressRing ringWidth={3.5} />
        </Animated.View>
        <View style={styles.chipWrapper}>
          <StyledText
            style={{ color: colors.common.white }}
            variant="b2-m"
          >{`${userData?.profileCompletionPercentage}% completed`}</StyledText>
        </View>
        <StyledText variant="h3">Your profile is hidden!</StyledText>
        <StyledText
          style={{ textAlign: 'center', color: colors.typography.onyx }}
          variant="b1-m"
        >
          Without adding a photo, no one can see your profile
        </StyledText>
        <View style={{ width: '100%', marginTop: 16 }}>
          <BaseButton
            icon={<EditIcon color={colors.common.white} />}
            label="Fill your profile"
            size="lg"
            onPress={onPressButton}
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  chipWrapper: {
    alignSelf: 'center',
    backgroundColor: colors.semantics.cinnamonRed,
    borderColor: colors.common.white,
    borderRadius: 20,
    borderWidth: 1,

    paddingHorizontal: 6,
    paddingVertical: 2,
    position: 'absolute',
    top: 80,
  },
  image: {
    aspectRatio: 1 / 1,
    borderRadius: borderRadii.full,
  },
  imageWrapper: {
    alignSelf: 'center',

    aspectRatio: 1 / 1,
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.full,
    height: 80,
    marginBottom: dimensions[5],
  },
  outerWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.common.black + convertBase100ToHex(80),
  },
  wrapper: {
    alignItems: 'center',
    flex: 1,
    paddingHorizontal: dimensions[5],
  },
});

export default EditProfileHiddenIntervention;
