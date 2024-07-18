import { useMemo } from 'react';
import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useFetchAIConsumedProducts } from '@hooks';
import {
  BackWithShaftIcon,
  OutlinedText,
  ScreenFrame,
  StyledText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';

import styles from './styles';
import { Props } from './types';

const textMap = {
  cupid: 'CupidAI',
  rant: 'RantAI',
  roast: 'RoastAI',
};

const AIConsumedProductsScreen = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();

  const { data } = useFetchAIConsumedProducts();
  const consumedItems = useMemo(() => {
    const botType = route.params.botType;
    if (!data || !botType) return [];
    const items = data[botType as 'cupid' | 'rant' | 'roast'];
    return items;
  }, [data, route.params.botType]);

  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };

  const navigateBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const renderedProducts = consumedItems.map((plan) => {
    return (
      <View key={plan.itemId} style={styles.plan}>
        <FastImage
          source={{ uri: plan.itemUrl ?? '' }}
          style={styles.giftIcon}
        />
        <View style={styles.countWrapper}>
          <StyledText variant="b2-m">{`x${plan.count}`}</StyledText>
        </View>
      </View>
    );
  });

  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyles]}>
        <View style={styles.header}>
          <TopNavIconButton
            icon={<BackWithShaftIcon color={colors.primary.yaleBlue} />}
            onPress={navigateBack}
          />
          <OutlinedText>All gifts</OutlinedText>
        </View>
        <View style={styles.innerWrapper}>
          <StyledText>
            All gift purchases to {textMap[route.params.botType]}
          </StyledText>
          <View style={styles.giftsWrapper}>{renderedProducts}</View>
        </View>
      </View>
    </ScreenFrame>
  );
};

export default AIConsumedProductsScreen;
