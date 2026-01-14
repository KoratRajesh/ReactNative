import { View, Pressable } from 'react-native';
import styles from './styles';
import { ScrollView } from 'react-native-gesture-handler';
import { StyledText } from '@components';
import { Props } from './types';
import { useMemo } from 'react';
import {
  getComboText,
  getConsumableText,
  getLifetimeText,
  getSubscriptionText,
} from './utils';

const TermsOfModal = ({
  onClose,
  currentPlan,
  buttonLabel,
  isForComboPlan = false,
}: Props) => {
  const textToRender = useMemo(() => {
    const words = buttonLabel.split(' ');
    const validity = `${words[1]} ${words[2]}`;
    if (isForComboPlan) {
      return getComboText(currentPlan.price, currentPlan.productDetails.label);
    }
    if (currentPlan.label.includes('Lifetime')) {
      return getLifetimeText(
        currentPlan.productDetails.groupType,
        currentPlan.price,
        currentPlan.productDetails.items
      );
    } else if (currentPlan.productDetails.type !== 'SUBSCRIPTION') {
      return getConsumableText(
        currentPlan.price,
        validity,
        currentPlan.productDetails.groupType === 'TWO_X_MEMES'
      );
    } else {
      return getSubscriptionText(
        currentPlan.productDetails.groupType,
        validity,
        currentPlan.price,
        currentPlan.productDetails.items
      );
    }
  }, [
    buttonLabel,
    currentPlan.label,
    currentPlan.price,
    currentPlan.productDetails.groupType,
    currentPlan.productDetails.items,
    currentPlan.productDetails.label,
    currentPlan.productDetails.type,
    isForComboPlan,
  ]);

  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.bgWrapper} onPress={onClose} />
      <View style={styles.innerWrapper}>
        <ScrollView bounces={false} contentContainerStyle={styles.scroll}>
          <StyledText>{textToRender.text + '\n'}</StyledText>
          {textToRender.points.map((point, index) => (
            <StyledText key={point} style={styles.point}>
              {index + 1}. {point}
            </StyledText>
          ))}
        </ScrollView>
      </View>
    </View>
  );
};

export default TermsOfModal;
