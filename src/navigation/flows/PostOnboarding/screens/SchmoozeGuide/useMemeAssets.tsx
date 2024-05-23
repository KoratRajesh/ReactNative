import { StyledText } from '@components';
import { colors } from '@foundation';
import styles from './styles';
import { useAppAssets } from '@hooks';

export const useMemeAssets = () => {
  const { data: lotties } = useAppAssets({
    select: (data) => ({
      memeOne: data.lotties['meme-fue-one-v1'],
      memeTwo: data.lotties['meme-fue-two'],
      memeThree: data.lotties['meme-fue-three'],
    }),
  });
  const assets = [
    {
      metaText: (
        <StyledText style={styles.text}>
          After every few swipes, you’ll see a profile compatible with your
          humor
        </StyledText>
      ),
      lottie: {
        uri: lotties?.memeOne ?? '',
      },
      title: (
        <StyledText style={styles.text} variant="h3">
          Swipe memes to see profiles
        </StyledText>
      ),
    },
    {
      metaText: null,
      lottie: {
        uri: lotties?.memeTwo ?? '',
      },
      title: (
        <StyledText style={styles.text} variant="h3">
          Swipe
          <StyledText
            style={{ color: colors.semantics.aquaGreen }}
            variant="h3"
          >
            {` right `}
          </StyledText>
          on the meme if you like it, and
          <StyledText
            style={{ color: colors.semantics.cinnamonRed }}
            variant="h3"
          >
            {` left `}
          </StyledText>
          if you don’t
        </StyledText>
      ),
    },
    {
      metaText: null,
      lottie: {
        uri: lotties?.memeThree ?? '',
      },
      title: (
        <StyledText style={styles.text} variant="h3">
          Swipe up on the meme if you
          <StyledText style={{ color: colors.others.trexPurple }} variant="h3">
            {` relate `}
          </StyledText>
          to it
        </StyledText>
      ),
    },
  ];
  return { assets };
};
