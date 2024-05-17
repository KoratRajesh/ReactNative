import { View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { BaseButton, StyledText } from '@components';

import styles from './styles';
import type { Props } from './types';
import { colors } from '@foundation';
const IncognitoCard = ({ onPressIncognito }: Props) => {
  return (
    <View style={styles.wrapper}>
      <FastImage
        source={require('@images/incognito/incognito.webp')}
        style={styles.logo}
      />
      <View style={styles.textView}>
        <StyledText style={{ textAlign: 'center' }} variant="h3">
          Try Incognito mode
        </StyledText>
        <StyledText style={styles.centeredText}>
          People will see your photo and profile ONLY if you like them
        </StyledText>
      </View>
      <View style={styles.metaView}>
        <View style={styles.imageView}>
          <FastImage
            source={require('@images/incognito/maskIncognito.webp')}
            style={styles.maskImage}
          />
        </View>
        <StyledText style={styles.metaText} variant="b2-m">
          No one can see your profile first
        </StyledText>
      </View>
      <View style={styles.buttonView}>
        <BaseButton label="Turn on incognito mode" onPress={onPressIncognito} />
        <StyledText
          variant="b2-m"
          style={[
            styles.centeredText,
            { color: colors._newColors.typography.tDisabled },
          ]}
        >
          You can change this later
        </StyledText>
      </View>
    </View>
  );
};

export default IncognitoCard;
