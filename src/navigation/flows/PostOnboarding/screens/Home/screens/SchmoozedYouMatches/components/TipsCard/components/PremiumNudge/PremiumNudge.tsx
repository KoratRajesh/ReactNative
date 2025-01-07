import { View } from 'react-native';
import AnimatedLottieView from 'lottie-react-native';

import { StyledText } from '@components';

import styles from './styles';
import { useAppAssets, useUserDetailsQuery } from '@hooks';
import { getAge } from '@utils';
const PremiumNudge = () => {
  const { data: lottie } = useAppAssets({
    select: (data) => data.lotties['premium'],
  });

  const { data: dob = '' } = useUserDetailsQuery({
    select: (data) => data.dob,
  });
  const age = getAge(new Date(dob));
  const isUnderage = age ? age < 18 : false;

  return (
    <View style={styles.wrapper}>
      <AnimatedLottieView
        autoPlay
        loop
        cacheComposition={false}
        source={{ uri: lottie ?? '' }}
        style={styles.memesImage}
      />
      <StyledText style={styles.cardDescription} variant="b2-m">
        Get Premium and increase your chances of getting a{' '}
        {isUnderage ? 'BFF' : 'match'} by up to 10x!
      </StyledText>
    </View>
  );
};

export default PremiumNudge;
