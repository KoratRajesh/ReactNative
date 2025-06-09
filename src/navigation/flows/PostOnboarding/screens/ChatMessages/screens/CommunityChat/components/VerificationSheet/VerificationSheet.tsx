import {
  BaseButton,
  Divider,
  HighlightedText,
  Show,
  StyledText,
} from '@components';

import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Props } from './types';
import { View } from 'react-native';
import { colors } from '@foundation';
import styles from './styles';
import { useUserDetailsQuery } from '@hooks';

const options = [
  {
    text: `This group is anonymous. You will be using a unique handle to maintain anonymity.`,
    coloredWords: [`anonymous`],
    color: colors.primary.yaleBlue,
  },
  {
    text: `This is a safe space for the women of Schmooze. Be nice and be respectful to all, good vibes only!`,
    coloredWords: [`safe space`],
    color: colors.primary.yaleBlue,
  },
  {
    text: `Don't spam or send any promotional content.`,
    coloredWords: [`Don't spam`],
    color: colors.primary.yaleBlue,
  },
];

const VerificationSheet = ({
  uri,
  title,
  description,
  onPressVerify,
}: Props) => {
  const { data: verificationState = 'NA' } = useUserDetailsQuery({
    select: (data) => data.verificationState,
  });

  const renderedOptions = options.map((option) => {
    return (
      <View key={option.text} style={styles.option}>
        <StyledText
          style={{ color: colors.typography.onyx }}
          variant="b2-m"
        >{`\u2022`}</StyledText>
        <HighlightedText
          colorVariant="b2-b"
          normalColor={colors.typography.onyx}
          style={{ flex: 1 }}
          variant="b2-m"
          {...option}
        />
      </View>
    );
  });

  return (
    <View style={styles.wrapper}>
      <View>
        <FastImage resizeMode="cover" source={{ uri }} style={styles.avatar} />
        <StyledText style={[styles.title, styles.centeredText]} variant="h3">
          Welcome to {title ?? ''}
        </StyledText>
        <View style={styles.handle} />
      </View>
      <View style={styles.bottomWrapper}>
        <StyledText style={styles.centeredText} variant="b2-m">
          {description}
        </StyledText>
        <LinearGradient
          colors={['#EDF6FF', '#FCFFF2']}
          style={styles.guidelinesWrapper}
        >
          <StyledText style={styles.centeredText} variant="h4">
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
