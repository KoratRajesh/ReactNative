import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { ScrollView } from 'react-native-gesture-handler';

import { BaseButton, Show, StyledText } from '@components';

import { PopularChip, PriceCard } from '../../../Pricing/components';

import styles from './styles';
import { Props } from './types';

const OfferCard = ({
  baseplans,
  buttonLabel,
  groupType,
  onClickPlan,
  onClickPurchase,
  selectedPlan,
}: Props) => {
  const type = groupType === 'SUBSCRIPTION' ? 'SUBSCRIPTION' : 'CONSUMABLE';

  const renderedPlans = baseplans.map((item) => {
    const isItemSelected = selectedPlan?.id === item.id;

    return (
      <View key={item.id}>
        <PriceCard
          groupType={groupType}
          isSelected={isItemSelected}
          plan={item}
          setButtonLabel={onClickPlan}
          type={type}
        />
        <Show when={item.isPopular}>
          <View style={styles.popularWrapper}>
            <PopularChip />
          </View>
        </Show>
      </View>
    );
  });

  return (
    <View style={styles.wrapper}>
      <StyledText style={styles.text} variant="b-ultra">
        ONLY FOR YOU ❤️
      </StyledText>
      <FastImage
        style={styles.gif}
        source={{
          uri: 'https://vormir.schmooze.tech/app-assets/gifs/meme-vibe-min.gif',
        }}
      />
      <StyledText style={styles.text}>
        Get a premium subscription and get up to 10x more matches*
      </StyledText>
      <ScrollView
        bounces
        horizontal
        contentContainerStyle={styles.pricingWrapper}
        showsHorizontalScrollIndicator={false}
      >
        <View style={styles.plansWrapper}>{renderedPlans}</View>
      </ScrollView>
      <BaseButton label={buttonLabel} onPress={onClickPurchase} />
    </View>
  );
};

export default OfferCard;
