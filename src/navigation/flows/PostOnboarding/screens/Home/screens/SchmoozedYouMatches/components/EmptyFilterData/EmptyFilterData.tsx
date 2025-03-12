import { View } from 'react-native';
import { BaseButton, StyledText } from '@components';
import styles from './styles';
import { Props } from './types';
import FastImage from 'react-native-fast-image';

const EmptyFilterData = ({ onTapExploreNow, title, subtitle }: Props) => {
  return (
    <View style={styles.wrapper}>
      <View>
        <FastImage
          resizeMode="contain"
          source={require('@images/UGCFlow/cat-box.webp')}
          style={styles.catBox}
        />
        <View style={styles.infoWrap}>
          <StyledText style={styles.titleText} variant="b1-m">
            {title}
          </StyledText>
          <StyledText style={styles.subtitleText} variant="b1">
            {subtitle}
          </StyledText>
        </View>
      </View>
      <View style={styles.buttonWrap}>
        <BaseButton label="Explore now" onPress={onTapExploreNow} />
      </View>
    </View>
  );
};

export default EmptyFilterData;
