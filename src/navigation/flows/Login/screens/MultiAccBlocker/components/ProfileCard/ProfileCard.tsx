import { Pressable, View } from 'react-native';
import type { Props } from './types';
import styles from './styles';
import FastImage from 'react-native-fast-image';
import { ArrowIcon, StyledText, TextButton } from '@components';
import { colors, dimensions } from '@foundation';
import { getAge, truncateText } from '@utils';

const ProfileCard = ({ profile, onPressLogin }: Props) => {
  const age = getAge(profile.dob);
  return (
    <Pressable style={styles.wrapper} onPress={onPressLogin}>
      <FastImage source={{ uri: profile.photoUrl }} style={styles.avatar} />
      <View style={styles.textWrapper}>
        <StyledText style={styles.text}>{`${
          profile.firstName ?? '-'
        }, ${age}`}</StyledText>
        <StyledText
          style={{ color: colors.typography.onyx, textAlign: 'center' }}
          variant="c1-m"
        >
          {truncateText(profile.userLoginMethod, 15)}
        </StyledText>
      </View>
      <View style={{ alignItems: 'center', marginLeft: 'auto' }}>
        <TextButton
          icon={<ArrowIcon size={dimensions[4]} />}
          iconPosition="right"
          label="Login"
          onPress={onPressLogin}
        />
      </View>
    </Pressable>
  );
};

export default ProfileCard;
