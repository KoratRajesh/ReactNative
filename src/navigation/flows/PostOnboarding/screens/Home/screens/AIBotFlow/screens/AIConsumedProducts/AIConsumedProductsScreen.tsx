import {
  BackWithShaftIcon,
  OutlinedText,
  ScreenFrame,
  StyledText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';

import FastImage from '@d11/react-native-fast-image';
import { Props } from './types';
import { View } from 'react-native';
import styles from './styles';
import { useFetchAIConsumedProducts } from '@hooks';
import { useMemo } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const textMap = {
  cupid: 'CupidAI',
  rant: 'RantAI',
  roast: 'RoastAI',
  sexualWellness: 'Sex Ed AI',
};

const AIConsumedProductsScreen = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();

  const { data } = useFetchAIConsumedProducts();
  const consumedItems = useMemo(() => {
    const botType = route.params.botType;
    if (!data || !botType) return [];
    const items =
      data[botType as 'cupid' | 'rant' | 'roast' | 'sexualWellness'];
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
