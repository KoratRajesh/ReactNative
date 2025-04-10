import { Platform, View } from 'react-native';
import styles from './styles';
import FastImage from 'react-native-fast-image';
import { OutlinedText, StyledText } from '@components';
import { colors } from '@foundation';
import { Props } from './types';
import { useUserDetailsQuery } from '@hooks';
const assetMap = {
  blue: {
    compatibilityImage: require('@images/match-recommendation-screen/humor-comp-blue.webp'),
    background: require('@images/match-recommendation-screen/blue-bg-doodle.webp'),
    borderColor: colors.divider.dividerBlueDiv,
    backgroundColor: colors.background.arcticBlue,
  },
  green: {
    compatibilityImage: require('@images/match-recommendation-screen/humor-comp-green.webp'),
    background: require('@images/match-recommendation-screen/green-bg-doodle.webp'),
    borderColor: colors.greenShades.greenDull2,
    backgroundColor: '#DBF49F',
  },
};
const PercentageContainer = ({
  variant,
  matchProfilePhoto,
  humorScore,
}: Props) => {
  const formatted = parseFloat(humorScore).toFixed(1);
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
            variant == 'blue' ? colors.common.white : colors.common.transparent,
        },
      ]}
    >
      <View
        style={[
          styles.backgroundView,
          { backgroundColor: assetMap[variant].backgroundColor },
        ]}
      />
      <FastImage
        resizeMode="cover"
        source={assetMap[variant].background}
        style={styles.backgroundImage}
      />

      <View style={styles.vibeMatchWrap}>
        <StyledText
          style={styles.vibeMatchText}
          variant={Platform.OS === 'ios' ? 'b1-m' : 'b2-m'}
        >
          You both are
        </StyledText>
        <View style={{ alignItems: 'center' }}>
          <View style={styles.avatarWrapper}>
            <FastImage
              source={{ uri: selfPhoto?.[0]?.photoUrl ?? '' }}
              style={[
                styles.avatar,
                {
                  position: 'relative',
                  transform: [{ rotate: '-10deg' }],
                  borderColor: assetMap[variant].backgroundColor,
                },
              ]}
            />
            <FastImage
              source={{ uri: matchProfilePhoto }}
              style={[
                styles.avatar,
                {
                  transform: [{ rotate: '10deg' }],
                  borderColor: assetMap[variant].backgroundColor,
                },
              ]}
            />
          </View>
          <View
            style={[
              styles.scoreWrap,
              {
                borderColor:
                  variant == 'blue'
                    ? colors.divider.dividerBlueDiv
                    : colors.greenShades.greenDull2,
              },
            ]}
          >
            <OutlinedText variant="h3-pro">{formatted}%</OutlinedText>
          </View>
        </View>
        <StyledText
          style={styles.vibeMatchText}
          variant={Platform.OS === 'ios' ? 'b1-m' : 'b2-m'}
        >
          Vibe match
        </StyledText>
      </View>
    </View>
  );
};

export default PercentageContainer;
