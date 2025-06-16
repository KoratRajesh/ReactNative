import { Pressable, View } from 'react-native';
import styles from './styles';
import FastImage from '@d11/react-native-fast-image';
import { ArrowIcon, Divider, StyledText, TextButton } from '@components';
import { colors } from '@foundation';
import { Props } from './types';

const ComplimentPrompt = ({ navigateToCompliments }: Props) => {
  return (
    <Pressable style={styles.wrapper} onPress={navigateToCompliments}>
      <View style={styles.tipsWrapper}>
        <View style={styles.innerTrickWrapper}>
          <FastImage
            resizeMode="contain"
            source={require('@images/schmoozed-you-matches-screen/Tips.webp')}
            style={styles.bulb}
          />
          <StyledText variant="b2-m">Tips & Tricks</StyledText>
        </View>
      </View>
      <View style={styles.topWrapper}>
        <FastImage
          resizeMode="contain"
          source={require('@images/user-profile/ThunderCircle.webp')}
          style={styles.image}
        />
        <StyledText style={{ flex: 1 }} variant="b2-m">
          Increase the chance of matching 3x faster with compliments
        </StyledText>
      </View>
      <Divider color={colors.divider.dividerWhiteDiv} />
      <View style={styles.buttonWrapper}>
        <TextButton
          icon={<ArrowIcon color={colors.primary.yaleBlue} />}
          label="Get compliments"
          size="md"
          onPress={navigateToCompliments}
        />
      </View>
    </Pressable>
  );
};

export default ComplimentPrompt;
