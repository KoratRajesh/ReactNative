import { Show, StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { dimensions } from '@foundation';
import { useUserDetailsQuery } from '@hooks';
import { getAge } from '@utils';
import { Pressable, View } from 'react-native';
import ProgressRing from '../ProgressRing';
import styles from './styles';
import type { NameAgeLabelProps, Props } from './types';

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
}: NameAgeLabelProps) => {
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
          source={require('@assets/images/profile-verification-screen/verified-icon.webp')}
          style={{
            height: 20,
            width: 20,
          }}
        />
      </Show>
    </Pressable>
  );
};

const ProfileProgressRing = () => {
  const { data: percentComplete = 10 } = useUserDetailsQuery({
    select: (data) => data.profileCompletionPercentage,
  });

  return (
    <ProgressRing
      completePercent={percentComplete}
      style={styles.percentRing}
    />
  );
};

const ProfilePercentCompleteTag = () => {
  const { data: percentComplete = 10 } = useUserDetailsQuery({
    select: (data) => data.profileCompletionPercentage,
  });
  const percentCompleteLabel = `${percentComplete}% completed`;

  return (
    <View style={styles.tagWrapper}>
      <StyledText style={styles.completedText} variant="b2-m">
        {percentCompleteLabel}
      </StyledText>
    </View>
  );
};

export default Avatar;
export { ProfilePercentCompleteTag, ProfileProgressRing };
