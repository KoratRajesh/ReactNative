import { AnalyticsManager, EventEnum } from '@managers';
import {
  DashedLine,
  Divider,
  PrimaryButton,
  Show,
  StyledText,
  TickIcon,
} from '@components';
import { Fragment, useMemo } from 'react';
import { Pressable, View } from 'react-native';
import { colors, dimensions } from '@foundation';
import { useAppAssets, useMemeSeedsQueryV2, useUserDetailsQuery } from '@hooks';

import FastImage from '@d11/react-native-fast-image';
import { Props } from './types';
import styles from './styles';

const DIVIDER_COLOR = colors.divider.dividerWhiteDiv;

const StepOnboardModal = ({ onClose }: Props) => {
  const { data: userData } = useUserDetailsQuery({});

  const { data: memeVibeSeeds = [] } = useMemeSeedsQueryV2({
    select: (data) => data.data.memeVibeSeeds,
  });
  const { data: placeholder } = useAppAssets({
    select: (data) => data.other['user-placeholder'],
  });
  const onCloseModal = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.StepOnboarding,
      eventName: 'Popup appeared',
      properties: {
        steps,
      },
    });
    onClose();
  };
  const userLoginMethod = useMemo(() => {
    if (!userData) {
      return 'email';
    }
    return userData.userLoginMethod;
  }, [userData]);
  const photoDetails = useMemo(() => {
    if (!userData) {
      return {
        hasPhoto: false,
        uri: '',
      };
    }
    return {
      hasPhoto: userData.userMedia.length > 0,
      uri:
        userData.userMedia.length > 0
          ? userData.userMedia[0]?.photoUrl
          : placeholder,
    };
  }, [placeholder, userData]);

  const steps = useMemo(() => {
    const hasDatingPreference = !!userData?.datingIntentions;
    const hasMemePreference = memeVibeSeeds.some((category) =>
      category.topics.some((topic) => topic.isFollowed)
    );
    const profiledetailsCompleted =
      userData?.firstName && userData?.gender && userData?.dob;

    return [
      {
        name: 'Profile Details',
        isCompleted: profiledetailsCompleted,
      },
      {
        name: 'Dating Preferences',
        isCompleted: hasDatingPreference,
      },
      {
        name: 'Meme Preferences',
        isCompleted: hasMemePreference,
      },
    ];
  }, [
    memeVibeSeeds,
    userData?.datingIntentions,
    userData?.dob,
    userData?.firstName,
    userData?.gender,
  ]);

  const renderSteps = steps.map((step, index) => {
    return (
      <Fragment key={step.name}>
        <View style={styles.step}>
          <View
            style={[
              styles.tickWrapper,
              step.isCompleted ? styles.completedStyles : null,
              !step.isCompleted ? styles.tickBorder : null,
            ]}
          >
            <Show when={step.isCompleted}>
              <TickIcon color={colors.common.white} size={dimensions[3.5]} />
            </Show>
          </View>
          <StyledText>{step.name}</StyledText>
        </View>
        <Show when={index !== steps.length - 1}>
          <View style={{ left: 9 }}>
            <DottedLine />
          </View>
        </Show>
      </Fragment>
    );
  });
  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.bgWrapper} onPress={onCloseModal} />
      <View style={styles.innerWrapper}>
        <View style={styles.profilePicWrapper}>
          <FastImage
            source={{ uri: photoDetails.uri }}
            style={styles.profilePic}
          />
          <StyledText
            style={[styles.text, { color: colors.typography.onyx }]}
            variant="b2-m"
          >
            Signed in via:{' '}
            <StyledText
              style={{ color: colors.primary.yaleBlue }}
              variant="b2-m"
            >
              {userLoginMethod}
            </StyledText>
          </StyledText>
        </View>
        <Divider color={DIVIDER_COLOR} />
        <View style={styles.stepsWrapper}>
          <StyledText style={styles.text}>
            Complete all the steps to continue using schmooze
          </StyledText>
          <View style={styles.stepsCard}>{renderSteps}</View>
        </View>
        <PrimaryButton label="Ok, got it" onPress={onCloseModal} />
      </View>
    </View>
  );
};

export default StepOnboardModal;

const DottedLine = () => {
  return (
    <View style={styles.dottedLine}>
      <DashedLine
        axis="vertical"
        dashColor={colors.divider.dividerWhiteDiv}
        dashGap={2}
        dashLength={5}
        dashStyle={{
          borderRadius: 1.2,
        }}
        style={{
          flex: 1,
        }}
      />
    </View>
  );
};
