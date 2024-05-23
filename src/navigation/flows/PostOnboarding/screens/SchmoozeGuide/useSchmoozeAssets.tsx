import { StyledText } from '@components';
import styles from './styles';
import { colors } from '@foundation';
import { useAppAssets } from '@hooks';

export const schmoozeAssets = [
  {
    metaText: (
      <StyledText style={[styles.text, { color: colors.onyx }]}>
        And then you can slide into their DMs {`:)`}
      </StyledText>
    ),
    lottie: {
      uri: 'https://vormir.schmooze.tech/app-assets/lotties/its_a_match.json',
    },
    title: (
      <StyledText style={styles.text} variant="h3">
        It’s a match if you both Schmooze
      </StyledText>
    ),
  },
];

export const useSchmoozeAssets = () => {
  const { data: lottie } = useAppAssets({
    select: (data) => data.lotties.its_a_match,
  });
  const assets = [
    {
      metaText: (
        <StyledText style={[styles.text, { color: colors.onyx }]}>
          And then you can slide into their DMs {`:)`}
        </StyledText>
      ),
      lottie: {
        uri: lottie ?? '',
      },
      title: (
        <StyledText style={styles.text} variant="h3">
          It’s a match if you both Schmooze
        </StyledText>
      ),
    },
  ];
  return { assets };
};
