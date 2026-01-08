import styles from './styles';
import { Props } from './types';
import { View } from 'react-native';
import { PrimaryButton, StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { useUserDetailsQuery } from '@hooks';
import { useMemo } from 'react';

const MoreSectionSheet = ({ openFrom, onPressTurnOn }: Props) => {
  console.log('===>', openFrom);
  const { data: userMedia = [] } = useUserDetailsQuery({
    select: (data) => data.userMedia,
  });
  const imageUrl = useMemo(() => {
    return userMedia?.[0].photoUrl ?? '';
  }, [userMedia]);

  return (
    <View style={styles.wrapper}>
      <View style={styles.imageWrapper}>
        <FastImage
          resizeMode="cover"
          source={{ uri: imageUrl }}
          style={styles.image}
        />
        <View style={styles.iconWrap}>
          <FastImage
            resizeMode="contain"
            source={require('@images/incognito/mask.webp')}
            style={styles.icon}
          />
        </View>
      </View>
      <View style={styles.headerWrapper}>
        <StyledText style={styles.header} variant="h3">
          Go Incognito, browse without being seen
        </StyledText>
        <StyledText style={styles.subtitle} variant="b2-m">
          Keep your profile private - be seen only by people you’ve already sent
          likes to, and stay hidden from everyone else
        </StyledText>
      </View>
      <PrimaryButton
        label="Turn on Incognito Mode"
        size="lg"
        onPress={onPressTurnOn}
      />
    </View>
  );
};

export default MoreSectionSheet;
