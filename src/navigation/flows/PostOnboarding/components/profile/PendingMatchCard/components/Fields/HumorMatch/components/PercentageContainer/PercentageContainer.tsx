import { View } from 'react-native';
import styles from './styles';
import FastImage from 'react-native-fast-image';
import { OutlinedText } from '@components';
import { colors } from '@foundation';
import { Props } from './types';
import { useUserDetailsQuery } from '@hooks';
const assetMap = {
  blue: {
    compatibilityImage: require('@images/match-recommendation-screen/humor-comp-blue.webp'),
    background: require('@images/match-recommendation-screen/blue-bg-doodle.webp'),
    borderColor: colors._newColors.divider.dividerBlueDiv,
  },
  green: {
    compatibilityImage: require('@images/match-recommendation-screen/humor-comp-green.webp'),
    background: require('@images/match-recommendation-screen/green-bg-doodle.webp'),
    borderColor: colors.darkGreen,
  },
};
const PercentageContainer = ({
  variant,
  matchProfilePhoto,
  humorScore,
}: Props) => {
  const { data: selfPhoto } = useUserDetailsQuery({
    select: (data) => data.userMedia,
    notifyOnChangeProps: ['data'],
  });

  return (
    <View
      style={[
        styles.wrapper,
        { borderColor: assetMap[variant].borderColor },
        {
          backgroundColor:
            variant == 'blue' ? colors.paleBlue : colors.transparent,
        },
      ]}
    >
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
            source={{ uri: selfPhoto?.[0]?.photoUrl ?? '' }}
            style={[
              styles.avatar,
              {
                position: 'relative',
                left: 8,
                borderColor:
                  variant == 'blue' ? colors.paleBlue : colors.darkGreen,
              },
            ]}
          />
          <FastImage
            source={{ uri: matchProfilePhoto }}
            style={[
              styles.avatar,
              {
                borderColor:
                  variant == 'blue' ? colors.paleBlue : colors.darkGreen,
              },
            ]}
          />
        </View>
        <OutlinedText shadowVariant="sm">{humorScore} %</OutlinedText>
      </View>
    </View>
  );
};

export default PercentageContainer;
