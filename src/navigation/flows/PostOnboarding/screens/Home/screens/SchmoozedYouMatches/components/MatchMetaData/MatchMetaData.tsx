import { View } from 'react-native';
import { Props } from './types';
import { LinearGradient } from 'expo-linear-gradient';
import { Show, StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import styles from './styles';
import { getAge } from '@utils';

const MatchMetaData = ({
  name,
  dob,
  humorMatchPercentage,
  isVerified,
}: Props) => {
  const age = getAge(new Date(dob));
  return (
    <LinearGradient
      locations={[0, 0.3, 0.6, 1]}
      style={styles.metaData}
      colors={[
        'rgba(0, 0, 0, 0)',
        'rgba(0, 0, 0, 0.3)',
        'rgba(0, 0, 0, 0.7)',
        'rgba(0, 0, 0, 0.8)',
      ]}
    >
      <View style={styles.detailWrapper}>
        <View style={styles.nameWrapper}>
          <StyledText
            ellipsizeMode="tail"
            numberOfLines={1}
            style={[styles.text, { maxWidth: isVerified ? '70%' : '80%' }]}
            variant="h4"
          >{`${name}`}</StyledText>
          <StyledText style={styles.text}>{`, ${age}`}</StyledText>
          <Show when={isVerified}>
            <FastImage
              source={require('@images/profile-verification-screen/verified-icon.webp')}
              style={styles.verifiedIcon}
            />
          </Show>
        </View>
        <StyledText style={styles.flashText} variant="c1-m">{`${
          humorMatchPercentage % 1 > 0.09
            ? humorMatchPercentage.toFixed(1)
            : Math.floor(humorMatchPercentage)
        }% match`}</StyledText>
      </View>
    </LinearGradient>
  );
};

export default MatchMetaData;
