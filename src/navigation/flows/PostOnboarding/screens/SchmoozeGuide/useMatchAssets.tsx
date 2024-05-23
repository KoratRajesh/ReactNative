import { StyledText } from '@components';
import { colors } from '@foundation';
import styles from './styles';
import { useAppAssets } from '@hooks';

export const matchAssets = [
  {
    metaText: null,
    lottie: {
      uri: 'https://vormir.schmooze.tech/app-assets/lotties/schmooze_snooze.json',
    },
    title: (
      <StyledText style={styles.text} variant="h3">
        Click{' '}
        <StyledText style={{ color: colors.emeraldGreen }} variant="h3">
          Schmooze
        </StyledText>{' '}
        if you like the profile, or{' '}
        <StyledText style={{ color: colors.cinnabarRed }} variant="h3">
          Snooze
        </StyledText>{' '}
        if you don’t!
      </StyledText>
    ),
  },
];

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
          <StyledText style={{ color: colors.emeraldGreen }} variant="h3">
            Schmooze
          </StyledText>{' '}
          if you like the profile, or{' '}
          <StyledText style={{ color: colors.cinnabarRed }} variant="h3">
            Snooze
          </StyledText>{' '}
          if you don’t!
        </StyledText>
      ),
    },
  ];
  return { assets };
};
