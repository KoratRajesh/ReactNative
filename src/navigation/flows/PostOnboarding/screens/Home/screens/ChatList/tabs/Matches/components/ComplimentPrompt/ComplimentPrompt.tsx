import { Pressable, View } from 'react-native';
import styles from './styles';
import FastImage from 'react-native-fast-image';
import { ArrowIcon, Divider, StyledText, TextButton } from '@components';
import { colors } from '@foundation';
import { Props } from './types';

const ComplimentPrompt = ({ navigateToCompliments }: Props) => {
  return (
    <Pressable style={styles.wrapper} onPress={navigateToCompliments}>
      <View style={styles.topWrapper}>
        <FastImage
          resizeMode="contain"
          source={require('@images/user-profile/ThunderCircle.webp')}
          style={styles.image}
        />
        <StyledText style={{ flex: 1 }} variant="b2-m">
          Send a compliment and get a match up to 3x times faster
        </StyledText>
      </View>
      <Divider color={colors._newColors.divider.dividerWhiteDiv} />
      <View style={styles.buttonWrapper}>
        <TextButton
          icon={<ArrowIcon color={colors._newColors.primary.yaleBlue} />}
          label="Get compliments"
          size="md"
          onPress={navigateToCompliments}
        />
      </View>
    </Pressable>
  );
};

export default ComplimentPrompt;
