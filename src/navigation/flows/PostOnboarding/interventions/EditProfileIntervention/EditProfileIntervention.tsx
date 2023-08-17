import { BaseButton, EditIcon, StyledText } from '@components';
import { borderRadii, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { Pressable, View, StyleSheet } from 'react-native';

import { Image } from 'expo-image';

import { useUserDetailsPercentComplete, useUserDetailsQuery } from '@hooks';
import { ProfileProgressRing } from '../../screens/UserProfile/screens/UserProfileOverview/components/Avatar';

const EditProfileIntervention = ({ onClose, onClickEdit }) => {
  const { data } = useUserDetailsQuery();

  const { percentComplete } = useUserDetailsPercentComplete();
  const percentCompleteLabel = `${percentComplete}% completed`;

  return (
    <Pressable style={styles.outerWrapper} onPress={onClose}>
      <View style={styles.contentWrapper}>
        <StyledText variant="h3">Update profile</StyledText>

        <View
          style={styles.imageTile}
          // onPress={onPress}
        >
          <View style={styles.circleWrapper}>
            <View style={styles.imageWrapper}>
              <ProfileProgressRing />
              <Image
                style={styles.image}
                source={
                  (data && data.userMedia.length > 0
                    ? data.userMedia[0].photoUrl
                    : '') ?? ''
                }
              />
            </View>
            <View style={styles.tagWrapper}>
              <StyledText variant="b2-m">{percentCompleteLabel}</StyledText>
            </View>
          </View>
        </View>
        <StyledText
          variant="b2-m"
          style={{
            color: colors.onyxBlue,
            marginTop: dimensions[3],
            textAlign: 'center',
          }}
        >
          Completed profiles get up to 5x more Schmoozes from people. Tell
          potential matches a little more about you :)
        </StyledText>
        <View
          style={{
            width: '100%',
          }}
        >
          <BaseButton
            icon={<EditIcon />}
            label="Edit Profile"
            size="lg"
            onPress={onClickEdit}
          />
        </View>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  circleWrapper: {
    alignItems: 'center',

    justifyContent: 'center',
  },
  contentWrapper: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 12,
    bottom: 50,
    gap: dimensions[3],
    padding: dimensions[5],
    position: 'absolute',
    width: '100%',
  },
  image: {
    aspectRatio: 1 / 1,
    borderRadius: borderRadii.full,
  },
  imageTile: {
    alignItems: 'center',
  },
  imageWrapper: {
    aspectRatio: 1 / 1,
    backgroundColor: colors.white,
    borderRadius: borderRadii.full,

    height: dimensions[32],

    padding: dimensions[1.5],
    width: dimensions[32],
  },
  outerWrapper: {
    alignItems: 'center',
    backgroundColor: colors.black + convertBase100ToHex(80),
    height: '100%',
    padding: dimensions[5],

    width: '100%',
  },

  tagWrapper: {
    backgroundColor: colors.sunYellow,
    borderRadius: 20,
    bottom: 0,
    paddingHorizontal: 12,
    paddingVertical: 4,
    position: 'absolute',
  },
});

export default EditProfileIntervention;
