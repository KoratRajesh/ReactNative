import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';

import { BaseButton, Divider, Show, StyledText } from '@components';
import { colors } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { useUserDetailsQuery } from '@hooks';

import styles from './styles';
import { Props } from './types';

const gradientColors = [
  colors.common.black + convertBase100ToHex(90),
  colors.common.black + convertBase100ToHex(63),
  '#606060' + convertBase100ToHex(0),
  colors.common.white + convertBase100ToHex(0),
];

const options = [
  `This group is anonymous. You will be using a unique handle to maintain anonymity.`,
  `This is a safe space for the women of Schmooze. Be nice and be respectful to all, good vibes only!`,
  `Don't spam or send any promotional content.`,
];
const uri =
  'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/chat/women-group-1.webp';

const VerificationSheet = ({ onPressVerify }: Props) => {
  const { data: verificationState = 'NA' } = useUserDetailsQuery({
    select: (data) => data.verificationState,
  });
  const renderedOptions = options.map((option) => {
    return (
      <View key={option} style={styles.option}>
        <StyledText variant="b2-m">{`\u2022`}</StyledText>
        <StyledText variant="b2-m">{option}</StyledText>
      </View>
    );
  });

  return (
    <View style={styles.wrapper}>
      <LinearGradient colors={gradientColors} style={styles.gradient}>
        <FastImage source={{ uri }} style={styles.avatar} />
        <StyledText style={[styles.title, styles.centeredText]} variant="h3">
          Welcome to Beauty, Brains, and Beyond! 🔥
        </StyledText>
      </LinearGradient>
      <View style={styles.bottomWrapper}>
        <LinearGradient
          colors={['#EDF6FF', '#FCFFF2']}
          style={styles.guidelinesWrapper}
        >
          <StyledText style={styles.centeredText} variant="b2-b">
            Little things you should know
          </StyledText>
          <Divider color={colors.divider.dividerWhiteDiv} />
          <View>{renderedOptions}</View>
        </LinearGradient>
        <Show when={verificationState !== 'VERIFIED'}>
          <View style={styles.buttonWrapper}>
            <StyledText style={styles.centeredText} variant="b2-m">
              Only verified users can send messages in this community
            </StyledText>
            <BaseButton label="Verify now" onPress={onPressVerify} />
          </View>
        </Show>
      </View>
    </View>
  );
};

export default VerificationSheet;
