import { StyledText } from '@components';
import { colors } from '@foundation';
import styles from './styles';

export const memeAssets = [
  {
    metaText: (
      <StyledText style={styles.text}>
        After every few swipes, you’ll see a profile compatible with your humor
      </StyledText>
    ),
    lottie: {
      uri: 'https://vormir.schmooze.tech/app-assets/lotties/meme-fue-one-v1.json',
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
      uri: 'https://vormir.schmooze.tech/app-assets/lotties/meme-fue-two.json',
    },
    title: (
      <StyledText style={styles.text} variant="h3">
        Swipe
        <StyledText
          style={{ color: colors._newColors.semantics.aquaGreen }}
          variant="h3"
        >
          {` right `}
        </StyledText>
        on the meme if you like it, and
        <StyledText
          style={{ color: colors._newColors.semantics.cinnamonRed }}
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
      uri: 'https://vormir.schmooze.tech/app-assets/lotties/meme-fue-three.json',
    },
    title: (
      <StyledText style={styles.text} variant="h3">
        Swipe up on the meme if you
        <StyledText
          style={{ color: colors._newColors.others.trexPurple }}
          variant="h3"
        >
          {` relate `}
        </StyledText>
        to it
      </StyledText>
    ),
  },
];
