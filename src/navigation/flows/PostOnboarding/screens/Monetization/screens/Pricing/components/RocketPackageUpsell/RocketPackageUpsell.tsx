import { LinearGradient } from 'expo-linear-gradient';
import { ArrowIcon, PlusWithBgIcon, StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { Pressable, View } from 'react-native';
import styles from './styles';
import { Props } from './types';
import { colors } from '@foundation';
import { useFetchSingleFlowProducts } from '@hooks';
import { ProductFlow } from '@hooks/products/useFetchAllFlowsProducts';
import { useMemo } from 'react';

const RocketPackageUpsell = ({ onPress }: Props) => {
  const { data: products } = useFetchSingleFlowProducts({
    flowName: ProductFlow.ComboOffer,
  });
  const purchaseProducts = useMemo(() => {
    return products?.data?.flowDetails?.[ProductFlow.ComboOffer] ?? [];
  }, [products?.data?.flowDetails]);
  const rocketProduct = useMemo(() => {
    return purchaseProducts.find(
      (item) => item.screenName === 'COMBO_OFFER__ROCKET'
    );
  }, [purchaseProducts]);
  const productDetails = rocketProduct?.productDetails ?? [];
  const price = productDetails?.[0]?.price ?? null;

  return (
    <Pressable style={styles.wrapper} onPress={onPress}>
      <LinearGradient
        colors={['#E0F0FF', '#BDD5E5']}
        style={styles.borderGradient}
      />
      <View style={styles.comboOfferWrap}>
        <View style={styles.imageWrap}>
          <FastImage
            source={require('@images/common/shortcut.webp')}
            style={styles.shortcutIcon}
          />
          <View style={styles.plusIcon}>
            <PlusWithBgIcon size={12} />
          </View>
          <FastImage
            source={require('@images/common/boost.webp')}
            style={styles.boostIcon}
          />
        </View>
        <View style={styles.infoWrap}>
          <StyledText variant="b2-m">{`Special combo offer for you!`}</StyledText>
          <StyledText
            style={styles.boostShortcut}
            variant="b2-m"
          >{`Boost + Shortcut for ₹${price}`}</StyledText>
        </View>
        <ArrowIcon color={colors.primary.yaleBlue} size={16} />
      </View>
    </Pressable>
  );
};

export default RocketPackageUpsell;
