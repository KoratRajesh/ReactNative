import { ImageRequireSource, StyleSheet, View } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';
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
  playlist: 'Playlist',
  bio: 'Add a bio to introduce yourself',
  prompts: 'Written prompts',
  verification: 'Verify your profile',
};

const icons: Record<ProfileCompletionFieldType, Source | ImageRequireSource> = {
  photos: require('@assets/images/common/gallery.webp'),
  pronoun: require('@assets/images/common/pronouns.webp'),
  work: require('@assets/images/common/briefcase.webp'),
  college: require('@assets/images/common/gallery.webp'),
  hometown: require('@assets/images/common/gallery.webp'),
  languages: require('@assets/images/common/gallery.webp'),
  religiousBeliefs: require('@assets/images/common/gallery.webp'),
  height: require('@assets/images/common/gallery.webp'),
  drinking: require('@assets/images/common/gallery.webp'),
  smoking: require('@assets/images/common/gallery.webp'),
  interests: require('@assets/images/common/gallery.webp'),
  moviesShows: require('@assets/images/common/gallery.webp'),
  playlist: require('@assets/images/common/gallery.webp'),
  bio: require('@assets/images/common/gallery.webp'),
  prompts: require('@assets/images/common/gallery.webp'),
  verification: require('@assets/images/common/gallery.webp'),
};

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
