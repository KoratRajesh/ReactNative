import {
  Dimensions,
  Pressable,
  StyleProp,
  View,
  ViewStyle,
} from 'react-native';
import React, { useRef, useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { PremiumIcon, Show, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { NudgeCardProps } from './types';
import styles from './styles';
import PurchasableChip from './PurchasableChip';
import { ScrollView } from 'react-native-gesture-handler';

const screenWidth = Dimensions.get('window').width;

const NudgeCard = ({
  cardIndex,
  title,
  options,
  onPressChip,
  showChip = false,
  discount,
  discountAvailable,
  isSingleObject,
  isFullyVisible,
  isCombo = false,
  chipText,
}: NudgeCardProps) => {
  const scrollRef = useRef<ScrollView>(null);
  const discountText =
    discountAvailable && discount ? `${discount}% OFF` : undefined;
  const chipLabel = showChip ? discountText : chipText;

  const cardWidth = options.length > 1 ? dimensions[60] : dimensions[50];
  const chipCardWidth =
    isCombo || options.length > 1 ? dimensions[66] : dimensions[56];
  const baseWidth = chipLabel ? chipCardWidth : cardWidth;
  const fullWidth = screenWidth - dimensions[10];
  const cardStyle: StyleProp<ViewStyle> = [
    styles.nudgeCard,
    { width: isSingleObject ? fullWidth : baseWidth },
    chipLabel ? { left: -16 } : {},
  ];
  const [gradientWidth, setGradientWidth] = useState(0);

  return (
    <View
      style={{
        flexDirection: 'row',
        width: baseWidth + (chipLabel ? 22 : 0),
      }}
    >
      {chipLabel ? (
        <LinearGradient
          colors={['#0C6267', '#05252C']}
          style={styles.chipGradient}
          onLayout={(e) => setGradientWidth(e.nativeEvent.layout.height)}
        >
          <View style={[styles.chipInfo, { width: gradientWidth }]}>
            <Show when={discountText !== undefined && !chipText}>
              <PremiumIcon
                color={colors.common.white}
                size={14}
                strokeWidth={1.6}
              />
            </Show>
            <StyledText style={styles.chipText} variant="c1-m">
              {chipLabel}
            </StyledText>
          </View>
        </LinearGradient>
      ) : null}
      <Pressable
        style={cardStyle}
        onPress={() => onPressChip(options[0].key, true, options, cardIndex, 0)}
      >
        <StyledText style={styles.nudgeCardText} variant="b2-m">
          {title}
        </StyledText>
        <Show
          when={options.length > 1}
          fallback={
            <View style={styles.chipsWrapper}>
              <PurchasableChip
                option={options[0]}
                onPress={() =>
                  onPressChip(options[0].key, false, options, cardIndex, 0)
                }
              />
            </View>
          }
        >
          <ScrollView
            ref={scrollRef}
            horizontal
            bounces={false}
            contentContainerStyle={styles.chipsWrapper}
            scrollEnabled={isFullyVisible}
            scrollEventThrottle={16}
            showsHorizontalScrollIndicator={false}
          >
            {options.map((opt, index) => (
              <PurchasableChip
                key={opt.key}
                option={opt}
                onPress={() =>
                  onPressChip(opt.key, false, options, cardIndex, index)
                }
              />
            ))}
          </ScrollView>
        </Show>
      </Pressable>
    </View>
  );
};

export default React.memo(NudgeCard);
