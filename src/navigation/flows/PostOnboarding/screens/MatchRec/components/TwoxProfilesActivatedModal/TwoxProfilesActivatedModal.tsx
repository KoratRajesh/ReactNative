import { View, Pressable } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { StyledText, SwipeIcon } from '@components';
import { colors } from '@foundation';
import { Props } from './types';
import styles from './styles';
import { useFetchAvailableItems } from '@hooks';
import { useMemo } from 'react';

const TwoxProfilesActivatedModal = ({ onDismiss }: Props) => {
  const { data: availableItems } = useFetchAvailableItems();
  const totalDays = useMemo(() => {
    return availableItems?.itemsAvailable?.twoXMemes ?? 0;
  }, [availableItems?.itemsAvailable?.twoXMemes]);

  const title = `2x profiles activated! ✅`;
  const subtitle = `You're out of free memes and your plan is activated now enjoy more profiles`;

  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.bgWrapper} onPress={onDismiss} />
      <View style={styles.innerWrapper}>
        <View style={{ gap: 18 }}>
          <FastImage
            resizeMode="contain"
            source={require('@images/match-recommendation-screen/two-x-profile.webp')}
            style={styles.twoXTag}
          />
          <View style={styles.leftInfo}>
            <StyledText
              style={{ color: colors.greenShades.gShadesGreen_3 }}
              variant="b2-m"
            >{`${totalDays} ${
              totalDays > 1 ? 'days' : 'day'
            } Left`}</StyledText>
          </View>
        </View>
        <View style={styles.infoView}>
          <StyledText
            variant="h3"
            style={{
              color: colors.typography.vampireBlack,
              textAlign: 'center',
            }}
          >
            {title}
          </StyledText>
          <StyledText
            style={{
              color: colors.typography.onyx,
              textAlign: 'center',
            }}
          >
            {subtitle}
          </StyledText>
        </View>
        <Pressable
          style={{
            flexDirection: 'row',
            gap: 4,
            justifyContent: 'center',
            alignItems: 'center',
          }}
          onPress={onDismiss}
        >
          <SwipeIcon />
          <StyledText style={{ color: colors.primary.yaleBlue }}>
            Swipe memes
          </StyledText>
        </Pressable>
      </View>
    </View>
  );
};

export default TwoxProfilesActivatedModal;
