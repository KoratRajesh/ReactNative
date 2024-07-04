import { View } from 'react-native';
import type { Props } from './types';
import styles from './styles';
import FastImage from 'react-native-fast-image';
import { ArrowIcon, StyledText, TextButton } from '@components';
import { dimensions } from '@foundation';

const ProfileCard = ({ profile }: Props) => {
  return (
    <View style={styles.wrapper}>
      <FastImage source={{ uri: profile.photoUrl }} style={styles.avatar} />
      <View style={styles.textWrapper}>
        <StyledText>{`${profile.firstName}, ${profile.age}`}</StyledText>
        <StyledText>{profile.userLoginMethod}</StyledText>
      </View>
      <TextButton
        icon={<ArrowIcon size={dimensions[4]} />}
        iconPosition="right"
        label="Login"
      />
    </View>
  );
};

export default ProfileCard;
