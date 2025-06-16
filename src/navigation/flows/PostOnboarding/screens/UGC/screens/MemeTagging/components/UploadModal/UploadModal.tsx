import { View } from 'react-native';
import AnimatedLottieView from 'lottie-react-native';

import { colors } from '@foundation';
import { ProgressBar, StyledText } from '@components';

import { Props } from './types';
import styles from './styles';
import { useMemeTaggingData } from '@hooks';
import { useMemo } from 'react';

const UploadModal = ({ progress }: Props) => {
  const { data } = useMemeTaggingData({ select: (data) => data.ugcMemes });
  const textToRender = useMemo(() => {
    if (!data) return '';
    const sectionSet = new Set<number>();
    data.forEach((item) => {
      item.publishSections.forEach((section) => sectionSet.add(section));
    });
    if (sectionSet.size > 1) {
      return 'Publishing to memeverse and your profile';
    } else {
      if (sectionSet.has(2)) {
        return 'Publishing to memeverse';
      } else {
        return 'Publishing to your profile';
      }
    }
  }, [data]);
  return (
    <View style={styles.wrapper}>
      <View style={styles.bgWrapper} />
      <View style={styles.innerView}>
        <AnimatedLottieView
          autoPlay
          loop
          cacheComposition={false}
          source={require('@lottie/common/uploading_.json')}
          style={styles.lottie}
        />
        <View style={{ gap: 8, flexDirection: 'column', flex: 1 }}>
          <StyledText variant="b2-m">{textToRender}</StyledText>
          <ProgressBar
            backgroundColor={colors.others.paleBlue}
            borderColor={colors.common.transparent}
            color={colors.primary.yaleBlue}
            progress={progress}
            variant="sm"
          />
        </View>
      </View>
    </View>
  );
};

export default UploadModal;
