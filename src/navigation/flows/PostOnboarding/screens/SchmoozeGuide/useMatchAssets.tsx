import { StyledText } from '@components';
import { colors } from '@foundation';
import styles from './styles';
import { useAppAssets } from '@hooks';

export const useMatchAssets = () => {
  const { data: lottie } = useAppAssets({
    select: (data) => data.lotties.schmooze_snooze,
  });
  const assets = [
    {
      metaText: null,
      lottie: {
        uri: lottie ?? '',
      },
      title: (
        <StyledText style={styles.text} variant="h3">
          Click{' '}
          <StyledText
            style={{ color: colors.semantics.aquaGreen }}
            variant="h3"
          >
            Schmooze
          </StyledText>{' '}
          if you like the profile, or{' '}
          <StyledText
            style={{ color: colors.semantics.cinnamonRed }}
            variant="h3"
          >
            Snooze
          </StyledText>{' '}
          if you don’t!
        </StyledText>
      ),
    },
  ];
  return { assets };
};
