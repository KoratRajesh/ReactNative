import { borderRadii, colors, dimensions } from '@foundation';
import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { ArrowIcon, Show, StyledText, TextButton } from '@components';
import { Props } from './types';
import { useUserDetailsQuery } from '@hooks';

const ProfileVerificationTile = ({ onPress }: Props) => {
  const { data } = useUserDetailsQuery();

  const state = data?.verificationState ?? 'NA';

  const iconMap = {
    NA: require('@images/profile-verification-screen/na-verification.webp'),
    UNDER_REVIEW: require('@images/profile-verification-screen/pending-icon.webp'),
    VERIFIED: require('@images/profile-verification-screen/verified-icon.webp'),
    REJECTED: require('@images/profile-verification-screen/rejected-icon.webp'),
    UNDER_REVIEW__FACE_NOT_MATCH: require('@images/profile-verification-screen/pending-icon.webp'),
    UNDER_REVIEW__POSE_NOT_MATCH: require('@images/profile-verification-screen/pending-icon.webp'),
    REJECTED__FACE_NOT_MATCH: require('@images/profile-verification-screen/rejected-icon.webp'),
    REJECTED__POSE_NOT_MATCH: require('@images/profile-verification-screen/rejected-icon.webp'),
  };

  const ctaText = {
    NA: 'Verify your profile',
    UNDER_REVIEW: 'Verification under review',
    VERIFIED: 'You are verified',
    REJECTED: 'Verification failed',
    UNDER_REVIEW__FACE_NOT_MATCH: 'Under Review',
    UNDER_REVIEW__POSE_NOT_MATCH: 'Under Review',
    REJECTED__FACE_NOT_MATCH: 'Verification failed',
    REJECTED__POSE_NOT_MATCH: 'Verification failed',
  };

  return (
    <Pressable
      onPress={() => {
        if (
          ![
            'UNDER_REVIEW',
            'UNDER_REVIEW__POSE_NOT_MATCH',
            'UNDER_REVIEW__FACE_NOT_MATCH',
            'VERIFIED',
          ].includes(state)
        ) {
          onPress();
        }
      }}
    >
      <Show
        when={state !== 'NA'}
        fallback={
          <View
            style={{
              padding: dimensions[3],
              backgroundColor: colors.common.white,
              borderRadius: borderRadii['sm'],
              alignItems: 'center',
              justifyContent: 'space-between',
              flexDirection: 'row',
              marginTop: dimensions[1],
            }}
          >
            <View
              style={{
                alignItems: 'center',
                flexDirection: 'row',
                gap: dimensions[2],
              }}
            >
              <FastImage
                source={iconMap[state]}
                style={{
                  height: 24,
                  width: 24,
                }}
              />
              <StyledText variant="b1-m">Verify your profile</StyledText>
              <View style={{ flex: 1 }} />
              <StyledText
                style={{ color: colors.primary.yaleBlue }}
                variant="b1-m"
              >
                Verify
              </StyledText>
              <ArrowIcon color={colors.primary.yaleBlue} />
            </View>
          </View>
        }
      >
        <View
          style={{
            backgroundColor: colors.common.white,
            borderRadius: borderRadii['sm'],
            alignContent: 'center',
            alignItems: 'center',
            gap: dimensions[2],
            marginTop: dimensions[1],
            padding: dimensions[3],
          }}
        >
          <View
            style={{
              flexDirection: 'row',
              alignContent: 'center',
              alignItems: 'center',
              gap: dimensions[1],
              width: '100%',
            }}
          >
            <FastImage
              source={iconMap[state]}
              style={{
                height: 28,
                width: 28,
              }}
            />
            <StyledText variant="h4">{ctaText[state]}</StyledText>
            <View
              style={{
                flexDirection: 'row',
                marginLeft: 'auto',
                alignItems: 'center',
                gap: 2,
              }}
            >
              <Show
                when={[
                  'REJECTED',
                  'REJECTED__FACE_NOT_MATCH',
                  'REJECTED__POSE_NOT_MATCH',
                ].includes(state)}
              >
                <TextButton
                  label="Retry"
                  size="lg"
                  icon={
                    <Show
                      when={[
                        'REJECTED',
                        'REJECTED__FACE_NOT_MATCH',
                        'REJECTED__POSE_NOT_MATCH',
                      ].includes(state)}
                    >
                      <ArrowIcon color={colors.primary.yaleBlue} size={16} />
                    </Show>
                  }
                  onPress={onPress}
                />
              </Show>
            </View>
          </View>
          <Show
            when={
              state === 'REJECTED__POSE_NOT_MATCH' ||
              state === 'REJECTED__FACE_NOT_MATCH'
            }
          >
            <StyledText
              variant="b2-m"
              style={{
                color: colors.typography.onyx,
              }}
            >
              {state === 'REJECTED__POSE_NOT_MATCH'
                ? 'Copy the pose correctly and make sure your face is clearly visible'
                : 'Upload a profile photo that shows your face clearly before you retry verification'}
            </StyledText>
          </Show>
        </View>
      </Show>
    </Pressable>
  );
};

export default ProfileVerificationTile;
