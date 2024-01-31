import { Dimensions, View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { OutlinedText } from '@components';
import { colors, dimensions } from '@foundation';
import styles from './styles';

import { LinearGradient } from 'expo-linear-gradient';

const PremiumCard = () => {
  return (
    <LinearGradient
      colors={['#0A575C', '#032022']}
      style={[
        styles.cardWrapper,
        {
          backgroundColor: colors.white,
          width: Dimensions.get('window').width * 0.8,
          flexDirection: 'row',
        },
      ]}
    >
      <FastImage
        source={require('@images/user-profile/PremiumCrown.webp')}
        style={{ height: dimensions[13], aspectRatio: 1 }}
      />
      <View style={{ alignItems: 'center', gap: 8 }}>
        <OutlinedText variant="h3-pro">Schmooze Premium</OutlinedText>
      </View>
    </LinearGradient>
  );
};

export default PremiumCard;
