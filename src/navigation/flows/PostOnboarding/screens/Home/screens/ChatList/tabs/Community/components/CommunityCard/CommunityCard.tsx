import { View } from 'react-native';
import styles from './styles';
import FastImage, { ImageStyle } from 'react-native-fast-image';
import { BaseButton, StyledText, UptrendIcon } from '@components';
import { useFetchInitData } from '@hooks';
import { useMemo } from 'react';
import { colors, dimensions } from '@foundation';
import { useNavigation } from '@react-navigation/native';
import { ChatListScreenNavigationProp } from '../../../../types';

const uri =
  'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/chat/women-group-1.webp';

const getNthCircleStyle = (n: number): ImageStyle => {
  return {
    zIndex: n,
    transform: [{ translateX: -n * dimensions[2] }],
  };
};

const CommunityCard = () => {
  const { data } = useFetchInitData();

  const navigation = useNavigation<ChatListScreenNavigationProp>();

  const onPressJoin = () => {
    navigation.navigate('ChatMessages', { screen: 'CommunityChat' });
  };

  const photos = useMemo(() => {
    if (!data) return [];
    const photos = data?.photoUploadPlaceholder;
    return photos.images;
  }, [data]);

  return (
    <View style={styles.wrapper}>
      <View style={{}}>
        <FastImage source={{ uri }} style={{ width: '100%', height: 193 }} />
      </View>
      <View style={styles.bottomWrapper}>
        <View style={styles.bottomTextWrapper}>
          <StyledText variant="h3">Beauty, Brains, and Beyond</StyledText>
          <StyledText style={styles.onyxText} variant="b2-m">
            An anonymous community for the women of Schmooze - share stories,
            seek advice, or just gossip about dating life, self-care, and more!
          </StyledText>
        </View>
        <View style={styles.statsWrapper}>
          <View style={styles.avatarRow}>
            {photos.map((photo, index) => {
              const avatarStyles = getNthCircleStyle(index);
              return (
                <FastImage
                  key={photo}
                  source={{ uri: photo }}
                  style={[styles.avatar, avatarStyles]}
                />
              );
            })}
          </View>
          <View style={styles.memberStats}>
            <UptrendIcon color={colors.semantics.aquaGreen} />
            <StyledText style={styles.memberText} variant="c1-m">
              183 active women
            </StyledText>
          </View>
        </View>
        <BaseButton label="Join now" onPress={onPressJoin} />
      </View>
    </View>
  );
};

export default CommunityCard;
