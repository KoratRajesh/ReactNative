import { StyledText } from '@components';
import { colors } from '@foundation';
import styles from './styles';

export const assetMapping = [
  {
    metaText: (
      <StyledText style={styles.metaText}>
        <StyledText style={{ color: colors.emeraldGreen }}>Schmooze</StyledText>{' '}
        or <StyledText style={{ color: colors.cinnabarRed }}>Snooze</StyledText>{' '}
        this profile to swipe memes again and see more profiles
      </StyledText>
    ),
    lottie: {
      uri: 'https://vormir.schmooze.tech/app-assets/lotties/match-fue-one.json',
    },
    title: (
      <StyledText style={styles.text} variant="h3">
        You get profiles based on meme-taste
      </StyledText>
    ),
  },
  {
    metaText: (
      <StyledText style={styles.metaText}>
        This will send them your like
      </StyledText>
    ),
    lottie: {
      uri: 'https://vormir.schmooze.tech/app-assets/lotties/match-fue-two.json',
    },
    title: (
      <StyledText style={styles.text} variant="h3">
        Like the profile? Click
        <StyledText style={{ color: colors.emeraldGreen }} variant="h3">
          {` Schmooze `}
        </StyledText>
      </StyledText>
    ),
  },
  {
    metaText: (
      <StyledText style={styles.metaText}>
        You will not see their profile again
      </StyledText>
    ),
    lottie: {
      uri: 'https://vormir.schmooze.tech/app-assets/lotties/match-fue-three.json',
    },
    title: (
      <StyledText style={styles.text} variant="h3">
        .. or
        <StyledText style={{ color: colors.cinnabarRed }} variant="h3">
          {` Snooze `}
        </StyledText>
        {"if you don't"}
      </StyledText>
    ),
  },
];
