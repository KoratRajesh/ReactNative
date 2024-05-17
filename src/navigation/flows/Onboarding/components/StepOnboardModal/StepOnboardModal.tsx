import { View, Pressable } from 'react-native';
import styles from './styles';
import FastImage from 'react-native-fast-image';
import {
  BaseButton,
  DashedLine,
  Divider,
  Show,
  StyledText,
  TickIcon,
} from '@components';
import { colors, dimensions } from '@foundation';
import { Fragment, useMemo } from 'react';
import { useMemeSeedsQuery, useUserDetailsQuery } from '@hooks';
import { Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';
const DIVIDER_COLOR = colors._newColors.divider.dividerWhiteDiv;

const StepOnboardModal = ({ onClose }: Props) => {
  const { data: userData } = useUserDetailsQuery({});

  const { data: vibeSeeds = [] } = useMemeSeedsQuery({
    select: (data) => data.vibeSeeds,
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
          ? userData.userMedia[0].photoUrl
          : 'https://vormir.schmooze.tech/app-assets/other/user-placeholder.png',
    };
  }, [userData]);

  const steps = useMemo(() => {
    const hasDatingPreference = (userData?.matchWithGenders.length ?? 0) > 0;
    const hasMemePreference =
      vibeSeeds.filter((item) => item.isFollowed).length > 0;
    return [
      {
        name: 'Profile Details',
        isCompleted: photoDetails.hasPhoto,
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
  }, [photoDetails.hasPhoto, userData?.matchWithGenders.length, vibeSeeds]);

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
              <TickIcon
                color={colors._newColors.common.white}
                size={dimensions[3.5]}
              />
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
            style={[styles.text, { color: colors._newColors.typography.onyx }]}
            variant="b2-m"
          >
            Signed in via:{' '}
            <StyledText
              style={{ color: colors._newColors.primary.yaleBlue }}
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
        <BaseButton label="Ok, got it" onPress={onCloseModal} />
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
        dashColor={colors._newColors.divider.dividerWhiteDiv}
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
