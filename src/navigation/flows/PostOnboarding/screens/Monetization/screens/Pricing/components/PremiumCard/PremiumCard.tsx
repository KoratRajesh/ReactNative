import { View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import FastImage from 'react-native-fast-image';

import { StyledText } from '@components';

import styles from './styles';
import { useFetchProducts } from '@hooks';
import { useMemo } from 'react';
import { Props } from './types';

const PremiumCard = ({ planId }: Props) => {
  const { data: subscriptionData } = useFetchProducts({
    select: (data) => data.data.SUBSCRIPTION,
  });

  const premiumOfferings = useMemo(() => {
    if (!subscriptionData) return { COMPLIMENT: 0, SUPERVIBE: 0 };
    const plan = subscriptionData
      .flatMap((item) => item.baseplans)
      .find((item) => item.id === planId);

    if (!plan) return { COMPLIMENT: 0, SUPERVIBE: 0 };

    const offerings = plan.items.reduce((acc, item) => {
      acc[item.name as string] = item.itemLimit;
      return acc;
    }, {} as Record<string, number>);

    return offerings;
  }, [planId, subscriptionData]);

  return (
    <LinearGradient colors={['#0A575C', '#032022']} style={styles.card}>
      <View style={styles.consumablesWrapper}>
        <View style={styles.consumablesView}>
          <View style={styles.consumable}>
            <FastImage
              source={require('@images/common/YellowStar.webp')}
              style={styles.icon}
            />
            <StyledText style={styles.consumableTitle} variant="b2-m">
              {premiumOfferings.SUPERVIBE} Supervibes per week
            </StyledText>
          </View>
          <View style={styles.consumable}>
            <FastImage
              source={require('@images/common/Thunder3D.webp')}
              style={styles.icon}
            />
            <StyledText style={styles.consumableTitle} variant="b2-m">
              {premiumOfferings.COMPLIMENT} Compliments per week
            </StyledText>
          </View>
        </View>
        <View style={styles.extraMemes}>
          <FastImage
            source={require('@images/user-profile/2xMeme.webp')}
            style={styles.icon}
          />
          <StyledText style={styles.consumableTitle} variant="b2-m">
            2x Memes everyday
          </StyledText>
        </View>
      </View>
      <FastImage
        source={require('@images/common/doodle-white.webp')}
        style={styles.doodle}
      />
    </LinearGradient>
  );
};

export default PremiumCard;
