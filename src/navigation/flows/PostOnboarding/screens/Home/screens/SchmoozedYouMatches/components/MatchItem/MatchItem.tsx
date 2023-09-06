import { StyledText } from '@components';
import { Dimensions, View } from 'react-native';
import type { Props } from './types';
import { Image } from 'expo-image';
import styles from './styles';
import { getAge } from '@utils';
import { colors } from '@foundation';
import { LinearGradient } from 'expo-linear-gradient';

const MatchItem = ({ item }: Props) => {
  const imageWidth = (Dimensions.get('screen').width - 56) / 2;
  return (
    <View style={{ borderRadius: 12 }}>
      <Image
        placeholder={require('@images/Onboarding/UserPlaceholder.png')}
        source={item.otherUserProfile.userMedia[0].photoUrl}
        style={[styles.media, { width: imageWidth }]}
      />
      <View
        style={{
          position: 'absolute',
          width: imageWidth,
          left: 8,
          bottom: 8,
        }}
      >
        <MetaData
          dob={item.otherUserProfile.dob}
          humorMatchPercentage={item.matchDetails.humorMatchPercentage}
          name={item.otherUserProfile.firstName}
        />
      </View>
    </View>
  );
};

const MetaData = ({ name, dob, humorMatchPercentage }) => {
  const age = getAge(new Date(dob));
  return (
    <LinearGradient
      colors={[
        'rgba(0, 0, 0, 0)',
        'rgba(0, 0, 0, 0.4)',
        'rgba(0, 0, 0, 0.5)',
        'rgba(0, 0, 0, 0.6)',
      ]}
      style={{
        borderBottomLeftRadius: 12,
        borderBottomRightRadius: 12,
        paddingLeft: 8,
      }}
    >
      <View style={{ flexDirection: 'column' }}>
        <StyledText
          style={{ color: colors.white }}
          variant="h4"
        >{`${name}, ${age}`}</StyledText>
        <StyledText
          style={{ color: colors.white }}
          variant="h4"
        >{`${humorMatchPercentage}% match`}</StyledText>
      </View>
    </LinearGradient>
  );
};

export default MatchItem;
