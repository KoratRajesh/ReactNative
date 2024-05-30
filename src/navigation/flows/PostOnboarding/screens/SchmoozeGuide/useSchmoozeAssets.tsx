import { StyledText } from '@components';
import styles from './styles';
import { colors } from '@foundation';
import { useAppAssets } from '@hooks';

export const useSchmoozeAssets = () => {
  const { data: lottie } = useAppAssets({
    select: (data) => data.lotties.its_a_match,
  });
  const assets = [
    {
      metaText: (
        <StyledText style={[styles.text, { color: colors.typography.onyx }]}>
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
