import { View } from 'react-native';
import styles from './styles';
import FastImage from 'react-native-fast-image';
import { OutlinedText } from '@components';
import { colors } from '@foundation';
import { Props } from './types';
const assetMap = {
  blue: {
    compatibilityImage: require('@images/match-recommendation-screen/humor-comp-blue.webp'),
    background: require('@images/match-recommendation-screen/blue-bg-doodle.webp'),
  },
  green: {
    compatibilityImage: require('@images/match-recommendation-screen/humor-comp-green.webp'),
    background: require('@images/match-recommendation-screen/green-bg-doodle.webp'),
  },
};
const PercentageContainer = ({
  variant,
  selfPhoto,
  matchProfilePhoto,
  humorScore,
}: Props) => {
  return (
    <View style={styles.wrapper}>
      <FastImage
        resizeMode="cover"
        source={assetMap[variant].background}
        style={styles.backgroundImage}
      />
      <FastImage
        source={assetMap[variant].compatibilityImage}
        style={styles.compatibilityImage}
      />
      <View style={styles.humorScoreWrapper}>
        <View style={styles.avatarWrapper}>
          <FastImage
            source={{ uri: selfPhoto ?? '' }}
            style={[
              styles.avatar,
              {
                position: 'relative',
                left: 7,
                borderColor: variant == 'blue' ? colors.paleBlue : colors.white,
              },
            ]}
          />
          <FastImage
            source={{ uri: matchProfilePhoto }}
            style={[
              styles.avatar,
              {
                borderColor: variant == 'blue' ? colors.paleBlue : colors.white,
              },
            ]}
          />
        </View>
        <OutlinedText>{humorScore} %</OutlinedText>
      </View>
    </View>
  );
};

export default PercentageContainer;
