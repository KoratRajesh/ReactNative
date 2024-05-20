import { StyledText } from '@components';
import { colors } from '@foundation';
import styles from './styles';

export const assetMapping = [
  {
    metaText: null,
    lottie: {
      uri: 'https://vormir.schmooze.tech/app-assets/lotties/schmooze_snooze.json',
    },
    title: (
      <StyledText style={styles.text} variant="h3">
        Click{' '}
        <StyledText
          style={{ color: colors._newColors.semantics.aquaGreen }}
          variant="h3"
        >
          Schmooze
        </StyledText>{' '}
        if you like the profile, or{' '}
        <StyledText
          style={{ color: colors._newColors.semantics.cinnamonRed }}
          variant="h3"
        >
          Snooze
        </StyledText>{' '}
        if you don’t!
      </StyledText>
    ),
  },
];
