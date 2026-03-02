import { StyleSheet, View } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';
import { StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { ProfileCompletionFieldType } from '../../../types';

type Props = {
  field: ProfileCompletionFieldType;
  title: string;
  subTitle?: string;
};

const icons = {
  Photos: require('@assets/images/common/gallery.webp'),
  Pronoun: require('@assets/images/common/pronouns.webp'),
  Work: require('@assets/images/common/briefcase.webp'),
  College: require('@assets/images/common/gallery.webp'),
  Hometown: require('@assets/images/common/gallery.webp'),
  Languages: require('@assets/images/common/gallery.webp'),
  ReligiousBeliefs: require('@assets/images/common/gallery.webp'),
  Height: require('@assets/images/common/gallery.webp'),
  Drinking: require('@assets/images/common/gallery.webp'),
  Smoking: require('@assets/images/common/gallery.webp'),
  Interests: require('@assets/images/common/gallery.webp'),
  MoviesShows: require('@assets/images/common/gallery.webp'),
  Playlist: require('@assets/images/common/gallery.webp'),
  Bio: require('@assets/images/common/gallery.webp'),
  Prompts: require('@assets/images/common/gallery.webp'),
  Verification: require('@assets/images/common/gallery.webp'),
};

const FieldHeader = ({ field, title, subTitle }: Props) => {
  return (
    <View style={styles.titleWrap}>
      <View style={styles.iconWrap}>
        <FastImage source={icons[field]} style={styles.icon} />
      </View>
      <View style={styles.textWrap}>
        <StyledText style={styles.title} variant="h3">
          {title}
        </StyledText>
        {subTitle ? (
          <StyledText style={styles.subTitle} variant="h3">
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
    textAlign: 'center',
  },
  textWrap: {
    gap: dimensions[3],
  },
  title: {
    textAlign: 'center',
  },
  titleWrap: { alignItems: 'center', gap: dimensions[3] },
});

export default FieldHeader;
