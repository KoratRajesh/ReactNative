import { View } from 'react-native';
import { Props } from './types';
import { Show, StyledText } from '@components';
import { SaveChip } from '../../../Pricing/components';
import styles from './styles';
import { colors } from '@foundation';

const PriceInfoCard = ({
  title,
  duration,
  isSelected,
  offerPrice,
  suffixToRender,
  originalPrice,
  discountPercentage,
}: Props) => {
  return (
    <View style={styles.wrapper}>
      <View
        style={[styles.planCardWrap, isSelected && styles.planCardSelected]}
      >
        <View>
          <StyledText style={styles.whiteText} variant="h2">
            {title}
          </StyledText>
          <StyledText style={styles.offeringTitle} variant="b2-m">
            {duration}
          </StyledText>
        </View>
        <View>
          <StyledText
            style={isSelected ? styles.greenText : styles.whiteText}
            variant="h2"
          >
            {`₹${offerPrice}`}
          </StyledText>
          <StyledText
            variant="b2-m"
            style={[
              styles.priceCardOriginalPrice,
              !suffixToRender && styles.originalPrice,
            ]}
          >
            {suffixToRender ? suffixToRender : `₹${originalPrice}`}
          </StyledText>
        </View>
      </View>
      <Show when={discountPercentage > 0}>
        <View style={styles.saveWrapper}>
          <SaveChip
            percentage={discountPercentage}
            textColor={isSelected ? colors.common.black : colors.common.white}
            viewBackgroundColor={
              isSelected ? colors.background.tidalGreen : colors.common.black
            }
          />
        </View>
      </Show>
    </View>
  );
};

export default PriceInfoCard;
