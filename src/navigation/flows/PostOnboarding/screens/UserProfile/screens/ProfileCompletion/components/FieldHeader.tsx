import { ImageRequireSource, StyleSheet, View } from 'react-native';
import {
  borderRadii,
  colors,
  dimensions,
  INTERESTS_ICON_MAP,
} from '@foundation';
import { StyledText } from '@components';
import FastImage, { Source } from '@d11/react-native-fast-image';
import { ProfileCompletionFieldType } from '../../../types';

type Props = {
  field: ProfileCompletionFieldType;
  title?: string;
  subTitle?: string;
};

const FIELD_TITLES: Record<ProfileCompletionFieldType, string> = {
  photos: 'Add Photos',
  pronoun: 'Select your pronouns',
  work: 'Add your work',
  college: 'Add your College',
  hometown: 'Add your hometown',
  languages: 'Languages you know',
  religiousBeliefs: 'What are your religious beliefs?',
  height: 'What is your height?',
  drinking: 'Do you drink?',
  smoking: 'Do you smoke?',
  interests: 'Add hobbies & flaunt your vibe',
  moviesShows: 'Movies & Shows',
  playlist: 'Flaunt your binge list',
  bio: 'Add a bio to introduce yourself',
  prompts: 'Written prompts',
  verification: 'Verify your profile',
};

const icons: Record<ProfileCompletionFieldType, Source | ImageRequireSource> = {
  photos: require('@images/photo-picker/gallery-round.webp'),
  pronoun: require('@images/common/pronouns.webp'),
  work: require('@images/common/briefcase.webp'),
  college: require('@images/common/school.webp'),
  hometown: require('@images/user-profile-edit-screen/hometown.webp'),
  languages: require('@images/user-profile-edit-screen/language.webp'),
  religiousBeliefs: require('@images/user-profile-edit-screen/religious-beliefs.webp'),
  height: require('@images/user-profile-edit-screen/height.webp'),
  drinking: require('@images/user-profile-edit-screen/drinking.webp'),
  smoking: require('@images/user-profile-edit-screen/smoking.webp'),
  interests: { uri: INTERESTS_ICON_MAP.art },
  moviesShows: require('@images/common/tvseries.webp'),
  playlist: require('@images/common/artist.webp'),
  bio: require('@images/common/pronouns.webp'),
  prompts: require('@images/common/bio.webp'),
  verification: require('@images/common/verified.webp'),
};

// hometown: require('@'),
// location: require('@images/match-recommendation-screen/location-blue.webp'),

const FieldHeader = ({ field, title, subTitle }: Props) => {
  const displayTitle = title ?? FIELD_TITLES[field];

  return (
    <View style={styles.titleWrap}>
      <View style={styles.iconWrap}>
        <FastImage source={icons[field]} style={styles.icon} />
      </View>
      <View style={styles.textWrap}>
        <StyledText style={styles.title} variant="h3">
          {displayTitle}
        </StyledText>
        {subTitle ? (
          <StyledText style={styles.subTitle} variant="b2-m">
            {subTitle}
          </StyledText>
        ) : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  icon: {
    aspectRatio: 1,
    height: dimensions[8],
  },
  iconWrap: {
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: colors.primary.blueShadesBlue_11,
    borderRadius: borderRadii.full,
    height: dimensions[15],
    justifyContent: 'center',
  },
  subTitle: {
    color: colors.typography.typoSecondary,
    textAlign: 'center',
  },
  textWrap: {
    gap: dimensions[1],
  },
  title: {
    textAlign: 'center',
  },
  titleWrap: { alignItems: 'center', gap: dimensions[3] },
});

export default FieldHeader;
