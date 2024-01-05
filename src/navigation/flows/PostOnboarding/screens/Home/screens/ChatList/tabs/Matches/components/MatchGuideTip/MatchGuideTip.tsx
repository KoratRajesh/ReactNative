import { Pressable, View } from 'react-native';

import { ArrowIcon, StyledText } from '@components';
import { colors } from '@foundation';

import styles from './styles';
import { Props } from './types';
import { useReactedMatchesCache } from '@hooks';
import { ReactNode } from 'react';
import FastImage from 'react-native-fast-image';

const MatchGuideTip = ({ navigateToMatchGuide }: Props) => {
  const { data: pendingMatches } = useReactedMatchesCache({
    select: (data) => data.pendingMatches,
  });

  const schmoozeReactsCount = pendingMatches
    ? [...pendingMatches].filter((item) => item.reaction === 'schmooze').length
    : 0;

  let elementToRender: ReactNode = null;
  switch (schmoozeReactsCount) {
    case 1:
      elementToRender = (
        <Pressable style={styles.guideWrapper} onPress={navigateToMatchGuide}>
          <StyledText>❤️</StyledText>
          <StyledText variant="b2-m">How do you match on Schmooze?</StyledText>
          <ArrowIcon color={colors.blueTypo} />
        </Pressable>
      );
      break;
    case 0:
      elementToRender = (
        <View style={{ padding: 12, overflow: 'hidden' }}>
          <StyledText variant="b2-m">
            You’ve Schmoozed some profiles. It’s a match if they Schmooze you
            back!
          </StyledText>
          <FastImage
            resizeMode="contain"
            source={require('@images/schmoozed-you-matches-screen/bulb-with-sparkles.webp')}
            style={styles.bulb}
          />
        </View>
      );
      break;
  }

  return <View style={styles.wrapper}>{elementToRender}</View>;
};

export default MatchGuideTip;
