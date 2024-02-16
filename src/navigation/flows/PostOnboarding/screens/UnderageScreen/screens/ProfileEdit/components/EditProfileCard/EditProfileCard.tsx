import { View } from 'react-native';
import styles from './styles';
import { ArrowIcon, Divider, StyledText, TextButton } from '@components';
import { colors } from '@foundation';
import { useUserDetailsQuery } from '@hooks';
import React, { useMemo } from 'react';
import { ProfileProgressRing } from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileOverview/components/Avatar';
import FastImage from 'react-native-fast-image';
import { Props } from './types';
const initialData = {
  photos: {
    maxCount: 5,
    currentCount: 1,
  },
  prompts: {
    maxCount: 2,
    currentCount: 0,
  },
  aboutMe: {
    maxCount: 5,
    currentCount: 0,
  },
  bingelist: {
    maxCount: 4,
    currentCount: 0,
  },
  artists: {
    maxCount: 4,
    currentCount: 0,
  },
};
const EditProfileCard = ({ navigateToEditProfile }: Props) => {
  const { data: profile } = useUserDetailsQuery({});
  const profileDetails = useMemo(() => {
    if (!profile) return initialData;
    const moreSections = [
      'datingIntentions',
      'smokingHabit',
      'drinkingHabit',
      'height',
      'religiousBelief',
    ];
    let filledMoreSections = 0;
    for (let i = 0; i < moreSections.length; i++) {
      const element = profile[moreSections[i]];
      if (element && element.length > 0) filledMoreSections++;
    }
    return {
      photos: {
        maxCount: 5,
        currentCount: profile.userMedia.length,
      },
      prompts: {
        maxCount: 2,
        currentCount: profile.bioPromptResponses.length,
      },
      aboutMe: {
        maxCount: 5,
        currentCount: filledMoreSections,
      },
      bingelist: {
        maxCount: 4,
        currentCount: profile.watchlist?.length ?? 0,
      },
      artists: {
        maxCount: 4,
        currentCount: profile.artists?.length ?? 0,
      },
    };
  }, [profile]);
  const onPress = (section: string) => {
    navigateToEditProfile(section);
  };
  return (
    <View style={styles.innerCard}>
      <View style={styles.imageTile}>
        <View style={styles.circleWrapper}>
          <View style={styles.imageWrapper}>
            <ProfileProgressRing />
            <FastImage
              style={styles.image}
              source={{
                uri:
                  (profile && profile.userMedia.length > 0
                    ? profile.userMedia[0].photoUrl
                    : '') ?? '',
              }}
            />
          </View>
          <View style={styles.tagWrapper}>
            <StyledText variant="b2-m">
              {profile?.profileCompletionPercentage}% completed
            </StyledText>
          </View>
        </View>
      </View>
      <SectionWithCount
        header="Upload Photos"
        subHeader={`${profileDetails.photos.currentCount} of ${profileDetails.photos.maxCount}`}
        onPress={() => onPress('photos')}
      />
      <Divider color={colors.dividerColor} />
      <SectionWithoutCount
        header="Verify photo"
        label="Verify"
        onPress={() => onPress('verify')}
      />
      <Divider color={colors.dividerColor} />
      <SectionWithoutCount
        header="Add work/college"
        label="Add"
        onPress={() => onPress('profession')}
      />
      <Divider color={colors.dividerColor} />
      <SectionWithoutCount
        header="Hometown"
        label="Add"
        onPress={() => onPress('hometown')}
      />
      <Divider color={colors.dividerColor} />
      <SectionWithCount
        header="About you"
        subHeader={`${profileDetails.prompts.currentCount} of ${profileDetails.prompts.maxCount}`}
        onPress={() => onPress('prompts')}
      />
      <Divider color={colors.dividerColor} />
      <SectionWithCount
        header="More About me"
        subHeader={`${profileDetails.aboutMe.currentCount} of ${profileDetails.aboutMe.maxCount}`}
        onPress={() => onPress('aboutMe')}
      />
      <Divider color={colors.dividerColor} />
      <SectionWithCount
        header="Bingelist"
        subHeader={`${profileDetails.bingelist.currentCount} of ${profileDetails.bingelist.maxCount}`}
        onPress={() => onPress('bingelist')}
      />
      <Divider color={colors.dividerColor} />
      <SectionWithCount
        header="Playlsit"
        subHeader={`${profileDetails.artists.currentCount} of ${profileDetails.artists.maxCount}`}
        onPress={() => onPress('artists')}
      />
    </View>
  );
};

const SectionWithCount = React.memo(
  ({
    header,
    onPress,
    subHeader,
  }: {
    header: string;
    onPress: () => void;
    subHeader: string;
  }) => {
    return (
      <View style={styles.section}>
        <View style={{ gap: 4 }}>
          <StyledText>{header}</StyledText>
          <StyledText style={{ color: colors.onyx }} variant="b2-m">
            {subHeader}
          </StyledText>
        </View>
        <View>
          <TextButton
            icon={<ArrowIcon />}
            iconPosition="right"
            label="Add"
            onPress={onPress}
          />
        </View>
      </View>
    );
  }
);
const SectionWithoutCount = React.memo(
  ({
    header,
    onPress,
    label,
  }: {
    header: string;
    onPress: () => void;
    label: string;
  }) => {
    return (
      <View style={styles.section}>
        <StyledText>{header}</StyledText>
        <TextButton
          icon={<ArrowIcon />}
          iconPosition="right"
          label={label}
          onPress={onPress}
        />
      </View>
    );
  }
);
export default EditProfileCard;
