import { AnalyticsManager, EventEnum } from '@managers';
import { Animated, StyleSheet, View } from 'react-native';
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
import { QueryKeyGenerator } from '@utils';
import { UserProfile } from '@types';
import { useQueryClient } from '@providers';

const MatchRecCompleteProfileCard = ({
  matchName,
  onPressFillProfile,
}: {
  matchName: string;
  matchUserAction?: string;
  onPressFillProfile: () => void;
}) => {
  const queryClient = useQueryClient();

  const shownRef = useRef(false);

  const userData = queryClient.getQueryData<UserProfile>(
    QueryKeyGenerator.SelfUser()
  );

  useEffect(() => {
    if (!shownRef.current) {
      shownRef.current = true;
      AnalyticsManager.logEvent({
        eventType: EventEnum.MatchRecCard,
        eventName: 'Fill your profile nudge Appeared',
      });
    }
  }, []);

  const collapseProgress = useSharedValue(0);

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
    <View
      style={{
        backgroundColor: colors.greenShades.gShadesGreen_8,
        borderColor: colors.greenShades.greenDull2,
        borderWidth: 1.2,
        borderRadius: 20,
        padding: 16,
        gap: 20,
      }}
    >
      <Animated.View style={[styles.imageWrapper, imageWrapperStyle]}>
        <FastImage
          source={require('@images/common/user-white-placeholder.webp')}
          style={styles.image}
        />
        <ProfileProgressRing ringWidth={3.5} />
      </Animated.View>
      <View style={styles.chipWrapper}>
        <StyledText
          style={{ color: colors.common.white }}
          variant="b2-m"
        >{`${userData?.profileCompletionPercentage}% completed`}</StyledText>
      </View>
      <StyledText
        variant="h3"
        style={{
          textAlign: 'center',
        }}
      >
        {`${matchName} can't see you if your profile is empty!`}
      </StyledText>
      <BaseButton
        icon={<EditIcon color={colors.common.white} />}
        label="Fill your profile"
        onPress={onPressFillProfile}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  chipWrapper: {
    alignSelf: 'center',
    backgroundColor: colors.semantics.cinnamonRed,
    borderColor: colors.greenShades.gShadesGreen_9,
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
  },
});

export default MatchRecCompleteProfileCard;
