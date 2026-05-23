import type { NameAgeLabelProps, Props } from './types';
import { Pressable, View } from 'react-native';
import { Show, StyledText } from '@components';
import { colors, dimensions } from '@foundation';

import FastImage from '@d11/react-native-fast-image';
import ProgressRing from '../ProgressRing';
import { getAge } from '@utils';
import styles from './styles';
import { useUserDetailsQuery } from '@hooks';

const Avatar = ({
  onPress,
  avatarSize = dimensions[32],
  editIconSize = dimensions[5],
}: Props) => {
  const { data } = useUserDetailsQuery();
  const age = data ? getAge(data.dob) : 0;

  const imageWrapperStyle = {
    width: avatarSize,
    padding: dimensions[1.5],
  };

  return (
    <Pressable style={styles.imageTile} onPress={onPress}>
      <View style={styles.circleWrapper}>
        <View style={[styles.imageWrapper, imageWrapperStyle]}>
          <ProfileProgressRing />
          <FastImage
            style={styles.image}
            source={{
              uri:
                (data && data.userMedia.length > 0
                  ? data.userMedia[0]?.photoUrl
                  : '') ?? '',
            }}
          />
          <View style={styles.editIconWrapper}>
            <FastImage
              source={require('@images/user-profile-edit-screen/edit-fab.webp')}
              style={{
                height: editIconSize,
                aspectRatio: 1,
              }}
            />
          </View>
        </View>
        <ProfilePercentCompleteTag />
      </View>

      <NameAgeLabel
        age={age}
        gender={data?.gender}
        isVerified={data?.isProfileVerified}
        name={data?.firstName ?? ''}
        onPress={onPress}
      />
    </Pressable>
  );
};

const NameAgeLabel = ({
  age,
  name,
  onPress,
  isVerified,
  gender,
}: NameAgeLabelProps) => {
  const verifiedIcon =
    gender === 'Non-Binary'
      ? require('@images/profile-verification-screen/lgbt-verified.webp')
      : require('@images/profile-verification-screen/verified-icon.webp');

  return (
    <Pressable
      style={{
        flexDirection: 'row',
        gap: dimensions[2],
      }}
      onPress={onPress}
    >
      <StyledText numberOfLines={1} variant="h3">
        {name}, {age ?? ''}
      </StyledText>
      <Show when={isVerified ?? false}>
        <FastImage
          source={verifiedIcon}
          style={{
            height: 20,
            width: 20,
          }}
        />
      </Show>
    </Pressable>
  );
};

const ProfileProgressRing = ({
  color = colors.primary.yaleBlue,
  ringWidth = 3.5,
}: {
  color?: string;
  ringWidth?: number;
}) => {
  const { data: percentComplete = 10 } = useUserDetailsQuery({
    select: (data) => data.profileCompletionPercentage,
  });

  return (
    <ProgressRing
      color={color}
      completePercent={percentComplete}
      ringWidth={ringWidth}
      style={styles.percentRing}
    />
  );
};

const ProfilePercentCompleteTag = () => {
  const { data } = useUserDetailsQuery({});
  const percentCompleteLabel = `${
    data?.profileCompletionPercentage ?? 0
  }% completed`;

  const hasPhoto =
    (data?.userMedia.filter(
      (media) => media.humanFaceReviewState !== 'PLACEHOLDER'
    ).length ?? 0) > 0;
  return (
    <View
      style={[
        styles.tagWrapper,
        !hasPhoto ? { backgroundColor: colors.semantics.cinnamonRed } : {},
      ]}
    >
      <StyledText
        variant="b2-m"
        style={[
          styles.completedText,
          !hasPhoto ? { color: colors.common.white } : {},
        ]}
      >
        {percentCompleteLabel}
      </StyledText>
    </View>
  );
};

export default Avatar;
export { ProfilePercentCompleteTag, ProfileProgressRing };
