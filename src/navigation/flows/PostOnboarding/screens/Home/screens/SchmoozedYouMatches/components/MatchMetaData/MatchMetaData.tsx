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
  hasUserAction,
  compliment,
  isSuperLiked,
}: Props) => {
  const age = getAge(new Date(dob));
  return (
    <View style={styles.wrapper}>
      <LinearGradient
        locations={[0, 0.22, 0.31, 0.37, 1]}
        style={styles.gradientBg}
        colors={[
          'rgba(0, 0, 0, 0.72)',
          'rgba(0, 0, 0, 0.60)',
          'rgba(0, 0, 0, 0.30)',
          'rgba(0, 0, 0, 0)',
          'rgba(0, 0, 0, 0)',
        ]}
      />
      <View style={[styles.metaData, { bottom: hasUserAction ? 4 : 8 }]}>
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
          <StyledText style={styles.flashText} variant="c1">{`${
            humorMatchPercentage % 1 > 0.09
              ? humorMatchPercentage.toFixed(1)
              : Math.floor(humorMatchPercentage)
          }% match`}</StyledText>
        </View>
        <Show when={hasUserAction}>
          <View style={styles.hasUserAction}>
            <Show when={!isSuperLiked}>
              <FastImage
                resizeMode="contain"
                source={require('@images/schmoozed-you-matches-screen/iceBreaker.webp')}
                style={styles.thunder}
              />
            </Show>
            <Show when={isSuperLiked}>
              <FastImage
                source={require('@images/common/supervibe-s.webp')}
                style={styles.supervibeIcon}
              />
            </Show>
            <StyledText numberOfLines={2} style={{ flex: 1 }} variant="b2-m">
              {isSuperLiked ? 'Supervibed you' : compliment}
            </StyledText>
          </View>
        </Show>
      </View>
    </View>
  );
};

export default MatchMetaData;
