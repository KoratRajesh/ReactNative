import { View } from 'react-native';
import styles from './styles';
import FastImage from 'react-native-fast-image';
import { StyledText } from '@components';
import { colors } from '@foundation';

const IncognitoCard = () => {
  return (
    <View style={styles.wrapper}>
      <FastImage
        source={require('@images/incognito/incognito.webp')}
        style={{ width: 84, height: 94, alignSelf: 'center' }}
      />
      <View style={styles.textView}>
        <StyledText style={{ textAlign: 'center' }} variant="h3">
          Try Incognito mode
        </StyledText>
        <StyledText style={{ textAlign: 'center', color: colors.onyx }}>
          Be seen only by people you like in Incognito mode
        </StyledText>
      </View>
      <View style={styles.metaView}>
        <View style={styles.imageView}>
          <FastImage
            source={require('@images/incognito/maskIncognito.webp')}
            style={{ width: 20, height: 20, alignSelf: 'center' }}
          />
        </View>
        <StyledText style={{ color: colors.onyx, flex: 1 }}>
          No one can see your profile before you like them
        </StyledText>
      </View>
    </View>
  );
};

export default IncognitoCard;
