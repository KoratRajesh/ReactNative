import { BaseButton, EditIcon, HighlightedText, StyledText } from '@components';
import { Pressable, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { useUserDetailsQuery } from '@hooks';
import { ProfileProgressRing } from '../../screens/UserProfile/screens/UserProfileOverview/components/Avatar';
import styles from './styles';
import { colors } from '@foundation';
import { useMemo } from 'react';

const EditProfileIntervention = ({ onClose, onClickEdit }) => {
  const { data } = useUserDetailsQuery();
  const { data: percentComplete = 10 } = useUserDetailsQuery({
    select: (data) => data.profileCompletionPercentage,
  });
  const percentCompleteLabel = `${percentComplete}% completed`;

  const result = useMemo(() => {
    if (data?.gender === 'Male') {
      return {
        title:
          'Complete your profile to rank higher and get seen first by potential matches.',
        highlightedText: ['rank higher'],
      };
    } else {
      return {
        title:
          'Complete your profile to attract the people who match your vibe.',
        highlightedText: ['attract', 'match your vibe.'],
      };
    }
  }, [data?.gender]);

  return (
    <Pressable style={styles.outerWrapper} onPress={onClose}>
      <View style={styles.contentWrapper}>
        <View style={styles.imageTile}>
          <View style={styles.circleWrapper}>
            <View style={styles.imageWrapper}>
              <ProfileProgressRing />
              <FastImage
                style={styles.image}
                source={{
                  uri:
                    (data && data.userMedia.length > 0
                      ? data.userMedia[0].photoUrl
                      : '') ?? '',
                }}
              />
            </View>
            <View style={styles.tagWrapper}>
              <StyledText style={styles.progressText} variant="b2-m">
                {percentCompleteLabel}
              </StyledText>
            </View>
          </View>
        </View>
        <HighlightedText
          color={colors.primary.blueShadesBlue_4}
          colorVariant="h3"
          coloredWords={result.highlightedText}
          normalColor={colors.typography.vampireBlack}
          style={styles.descriptionText}
          text={result.title}
          variant="b-ultra"
        />
        <View
          style={{
            width: '100%',
          }}
        >
          <BaseButton
            icon={<EditIcon />}
            label="Update profile"
            size="lg"
            onPress={onClickEdit}
          />
        </View>
      </View>
    </Pressable>
  );
};

export default EditProfileIntervention;
