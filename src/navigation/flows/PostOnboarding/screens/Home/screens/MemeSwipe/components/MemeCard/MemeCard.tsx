import { View } from 'react-native';

import {
  BookmarkIcon,
  MenuHorizontalIcon,
  NeumorphicButton,
  NeumorphicColoredButton,
  ShareIcon,
  StyledText,
} from '@components';
import CardFrame from '../CardFrame';
import CardContent from '../CardContent';
import CardContentOverlay from '../CardContentOverlay';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { Props } from './types';
import { shareToTwitter } from '../../../../../MemeShare';
/**
 * This card is meant to be used in the sub-tree of `Swipeable` component (available in
 * the parent directory). Because the `CardContentOverlay` component is used in this
 * component which uses `CardOffsetProvider` provided by the `Swipeable` component.
 */
const MemeCard = ({
  data,
  isFirst,
  swipeCutoffX,
  swipeCutoffY,
  onPressShare,
}: Props) => {
  const isUserShareableMeme = 'shareWith' in data && !!data.shareWith;
  const isVideo = data.type === 'video';

  // TODO: Attach press handler
  const renderedFirstButton = isUserShareableMeme ? (
    <NeumorphicColoredButton color={colors.bluePurple}>
      <View style={styles.buttonContent}>
        {/* TODO: Add photo and icon */}
        <StyledText variant="b2-m">
          Share with {data.shareWith!.firstName}
        </StyledText>
      </View>
    </NeumorphicColoredButton>
  ) : (
    <NeumorphicButton
      onPress={() => {
        shareToTwitter({ url: data.contentUrl, type: data.type });
      }}
    >
      <View style={styles.buttonContent}>
        <BookmarkIcon color={colors.black} />
        <StyledText variant="b2-m">Bookmark</StyledText>
      </View>
    </NeumorphicButton>
  );

  // TODO: Attach press handler
  const renderedSecondButton = isUserShareableMeme ? (
    <View style={styles.iconButtonWrapper}>
      <NeumorphicColoredButton color={colors.bluePurple}>
        <View style={styles.iconWrapper}>
          <MenuHorizontalIcon color={colors.white} size={dimensions[5]} />
        </View>
      </NeumorphicColoredButton>
    </View>
  ) : (
    <NeumorphicButton onPress={onPressShare}>
      <View style={styles.buttonContent}>
        <ShareIcon color={colors.black} />
        <StyledText variant="b2-m">Share</StyledText>
      </View>
    </NeumorphicButton>
  );

  return (
    <CardFrame>
      <CardContentOverlay
        swipeCutoffX={swipeCutoffX}
        swipeCutoffY={swipeCutoffY}
      >
        {/* TODO: Replace hardcoded blurhash value with actual value. */}
        <CardContent
          blurhash="9JCZRy01"
          contentUrl={data.contentUrl}
          isVideo={isVideo}
          shouldPlayVideo={isFirst}
        />
      </CardContentOverlay>
      <View style={styles.actionBar}>
        {renderedFirstButton}
        {renderedSecondButton}
      </View>
    </CardFrame>
  );
};

export default MemeCard;
