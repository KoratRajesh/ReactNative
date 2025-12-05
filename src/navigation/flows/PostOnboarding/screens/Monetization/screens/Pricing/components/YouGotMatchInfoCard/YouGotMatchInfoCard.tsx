import { LinearGradient } from 'expo-linear-gradient';
import { HighlightedText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { Pressable, View } from 'react-native';
import { colors } from '@foundation';
import { Props } from './types';
import styles from './styles';

const YouGotMatchInfoCard = ({
  onPress,
  profileImages,
  matchInfoTitle,
}: Props) => {
  if (profileImages.length === 0) return null;
  const renderProfileImages = () => {
    const count = profileImages.length;
    if (count === 1)
      return (
        <FastImage
          source={{ uri: profileImages[0] }}
          style={styles.oneProfileIcon}
        />
      );

    const positions =
      count === 2 ? styles.twoProfileContainer : styles.threeProfileContainer;
    const imageStyles =
      count === 2
        ? [styles.twoProfileFirst, styles.twoProfileSecond]
        : [
            styles.threeProfileFirst,
            styles.threeProfileThird,
            styles.threeProfileSecond,
          ];
    return (
      <View style={positions}>
        {profileImages.slice(0, count).map((uri, index) => (
          <FastImage
            key={uri}
            style={imageStyles[index]}
            source={{
              uri: uri?.includes('cloudinary')
                ? `https://drogon.schmooze.tech/v1/third-party/s3/cloudinary-ex/?source=chatlist&url=${encodeURIComponent(
                    uri
                  )}`
                : uri,
            }}
          />
        ))}
      </View>
    );
  };

  return (
    <Pressable style={styles.wrapper} onPress={onPress}>
      <LinearGradient
        colors={['#E0F0FF', '#BDD5E5']}
        style={styles.borderGradient}
      />
      <View style={styles.infoWrap}>
        {renderProfileImages()}
        <View style={{ flex: 1 }}>
          <HighlightedText
            exactMatch
            backgroundColor={colors.greenShades.gShadesGreen_10}
            color={colors.divider.dividerDark}
            colorVariant="b2-m"
            coloredWords={['because of ', 'Compliment', 'Supervibe', 'Poke']}
            normalColor={colors.typography.onyx}
            text={matchInfoTitle}
            variant="b2-m"
          />
        </View>
      </View>
    </Pressable>
  );
};

export default YouGotMatchInfoCard;
