import { View } from 'react-native';
import { PrimaryButton, StyledText } from '@components';
import styles from './styles';
import AnimatedLottieView from 'lottie-react-native';
import { colors } from '@foundation';
import { Props } from './types';
import FastImage from '@d11/react-native-fast-image';

const AiComplimentNudgeSheet = ({ onTapUseAiCompliment, name }: Props) => {
  return (
    <View style={styles.bottomSheet}>
      <View style={styles.wrapper}>
        <View style={{ gap: 8 }}>
          <StyledText
            style={{ color: colors.primary.yaleBlue, textAlign: 'center' }}
            variant="h3"
          >
            Don’t know what to say?
          </StyledText>
          <StyledText
            style={{
              color: colors.typography.vampireBlack,
              textAlign: 'center',
            }}
          >{`Take Schmooze AI’s help to impress ${name}`}</StyledText>
        </View>
        <View style={styles.bottomSheetContent}>
          <View style={styles.lottieWrapper}>
            <AnimatedLottieView
              autoPlay
              loop
              cacheComposition={false}
              source={require('@lottie/match-recommendation/ai-compliment-bs.json')}
              style={styles.lottie}
            />
          </View>
          <View style={{ width: '80%', alignSelf: 'center' }}>
            <PrimaryButton
              borderWidth={0}
              label=""
              size="md"
              customChild={
                <View
                  style={{
                    flexDirection: 'row',
                    gap: 8,
                    alignItems: 'center',
                  }}
                >
                  <FastImage
                    resizeMode="contain"
                    source={require('@images/common/Thunder3D.webp')}
                    style={styles.complimentIcon}
                  />
                  <StyledText>
                    <StyledText style={styles.whiteText}>Use </StyledText>
                    <StyledText style={styles.title}>FREE </StyledText>
                    <StyledText style={styles.whiteText}>
                      AI Compliment
                    </StyledText>
                  </StyledText>
                </View>
              }
              onPress={onTapUseAiCompliment}
            />
          </View>
        </View>
      </View>
    </View>
  );
};

export default AiComplimentNudgeSheet;
