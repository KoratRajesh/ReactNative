import { StyledText } from '@components';
import styles from './styles';
import { colors } from '@foundation';
import { useAppAssets, useUserDetailsQuery } from '@hooks';
import { getAge } from '@utils';

export const useSchmoozeAssets = () => {
  const { data: lottie } = useAppAssets({
    select: (data) => data.lotties.its_a_match,
  });
  const { data: dob = '' } = useUserDetailsQuery({
    select: (data) => data.dob,
  });
  const age = getAge(new Date(dob));
  const isUnderage = age ? age < 18 : false;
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
          It’s a {isUnderage ? 'BFF' : 'match'} if you both Schmooze
        </StyledText>
      ),
    },
  ];
  return { assets };
};
