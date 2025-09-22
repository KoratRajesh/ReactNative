import { View } from 'react-native';
import { Props } from './types';
import { LinearGradient } from 'expo-linear-gradient';
import { Show, StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { colors } from '@foundation';
import styles from './styles';

const MatchAction = ({
  compliment,
  isSuperLiked,
  isCrushMatch,
  gradientColors,
  crushText,
  isPoke = false,
}: Props) => {
  const matchActionAsset = isCrushMatch
    ? null
    : isSuperLiked
    ? require('@images/common/YellowStar.webp')
    : require('@images/match-recommendation-screen/blueThunder.webp');
  return (
    <LinearGradient colors={gradientColors} style={styles.bottomRadius}>
      <Show when={compliment.length > 0}>
        <FastImage
          style={styles.thunder}
          source={
            isPoke
              ? null
              : require('@images/schmoozed-you-matches-screen/iceBreaker.webp')
          }
        />
      </Show>
      <View
        style={[
          styles.matchAction,
          isSuperLiked ? styles.superlikePadding : null,
          compliment.length > 0 ? styles.complimentHeight : null,
        ]}
      >
        <Show when={isSuperLiked}>
          <FastImage
            source={matchActionAsset}
            style={styles.matchActionImage}
          />
        </Show>
        <StyledText
          numberOfLines={2}
          variant="b2-m"
          style={[
            { flex: 1 },
            isSuperLiked ? { color: colors.common.white } : null,
          ]}
        >
          {isCrushMatch
            ? crushText
            : isSuperLiked
            ? `Supervibed you`
            : compliment}
        </StyledText>
      </View>
    </LinearGradient>
  );
};

export default MatchAction;
