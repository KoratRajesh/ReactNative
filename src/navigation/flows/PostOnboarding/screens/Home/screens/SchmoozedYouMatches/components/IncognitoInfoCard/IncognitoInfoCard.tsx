import { View, Pressable } from 'react-native';
import FastImage from 'react-native-fast-image';

import { Divider, StyledText } from '@components';
import { colors } from '@foundation';

import styles from './styles';

const IncognitoInfoCard = () => {
  return (
    <View style={styles.wrapper}>
      <View style={styles.topView}>
        <FastImage
          resizeMode="contain"
          source={require('@images/incognito/incognito.webp')}
          style={styles.image}
        />
        <View style={styles.textView}>
          <StyledText variant="h4">{`You've gone incognito`}</StyledText>
          <StyledText style={styles.metaText} variant="b2-m">
            You have some pending likes. Others cannot Schmooze you first.
          </StyledText>
        </View>
      </View>
      <Divider color={colors.dividerColor} />
      <Pressable>
        <StyledText style={styles.incognitoText}>Turn off incognito</StyledText>
      </Pressable>
    </View>
  );
};

export default IncognitoInfoCard;
