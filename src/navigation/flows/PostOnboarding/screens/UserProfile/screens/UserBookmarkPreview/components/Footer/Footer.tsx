import { Pressable, View } from 'react-native';
import { BookmarkIcon, Divider, ShareIcon, StyledText } from '@components';
import { colors, dimensions } from '@foundation';

import styles from './styles';
import { Props } from './types';

const Footer = ({
  bookmarkFillColor,
  onSharePress,
  onBookmarkPress,
}: Props) => {
  return (
    <View style={styles.footerWrapper}>
      <Divider color={colors.onyx} />
      <View style={styles.footerButtonWrapper}>
        <Pressable style={styles.footerButton} onPress={onSharePress}>
          <ShareIcon color={colors.white} size={dimensions[6]} />
          <StyledText style={{ color: colors.white }}>Share</StyledText>
        </Pressable>
        <View style={styles.footerDivider} />
        <Pressable style={styles.footerButton} onPress={onBookmarkPress}>
          <BookmarkIcon
            color={colors.white}
            fillColor={bookmarkFillColor}
            size={dimensions[6]}
          />
          <StyledText style={{ color: colors.white }}>Bookmark</StyledText>
        </Pressable>
      </View>
    </View>
  );
};

export default Footer;
