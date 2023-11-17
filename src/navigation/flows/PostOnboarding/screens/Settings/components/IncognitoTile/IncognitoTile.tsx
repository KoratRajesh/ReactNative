import { View } from 'react-native';
import styles from './styles';
import { StyledText, Switch } from '@components';
import FastImage from 'react-native-fast-image';

const IncognitoTile = () => {
  return (
    <View style={styles.wrapper}>
      <FastImage
        resizeMode={'contain'}
        source={require('@images/incognito/incognito.webp')}
        style={styles.image}
      />
      <View style={styles.textView}>
        <StyledText variant="h4">Incognito mode</StyledText>
        <StyledText variant="b2-m">
          Be seen only by people you like in Incognito mode
        </StyledText>
      </View>
      <View style={styles.switch}>
        <Switch
          isSelected
          variant="experimental"
          onChange={(isSelected) => console.log({ isSelected })}
        />
      </View>
    </View>
  );
};

export default IncognitoTile;
