import { View, Pressable } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { InfoIcon, StyledGradientText, StyledText } from '@components';
import { colors } from '@foundation';
import styles from './styles';
import { FeatureRowProps, IncludedTitleWithSeparatorProps } from './types';

export const FeatureRow = ({
  icon,
  text,
  onPressInfo,
  showGradientText,
}: FeatureRowProps) => (
  <View style={styles.featureRow}>
    <FastImage
      resizeMode="contain"
      source={icon}
      style={styles.featureRowIcon}
    />
    <View style={styles.featureRowText}>
      {showGradientText ? (
        <StyledGradientText
          colors={['#EDFAC5', '#FFFFFF']}
          end={{ x: 1, y: 0 }}
          start={{ x: 0, y: 0 }}
          variant="b2-m"
        >
          {text}
        </StyledGradientText>
      ) : (
        <StyledText
          style={{ color: colors.typography.tDisabled }}
          variant="b2-m"
        >
          {text}
        </StyledText>
      )}

      {onPressInfo ? (
        <Pressable style={styles.infoIconWrap} onPress={onPressInfo}>
          <InfoIcon
            color={colors.typography.onyx}
            size={12}
            strokeWidth={0.82}
          />
        </Pressable>
      ) : null}
    </View>
  </View>
);

export const IncludedTitleWithSeparator = ({
  includedTitle,
}: IncludedTitleWithSeparatorProps) => {
  return (
    <View style={styles.planTitleWrap}>
      <FastImage
        resizeMode="contain"
        source={require('@images/match-recommendation-screen/heart-divider-blue.webp')}
        style={styles.heartDivider}
      />
      <StyledText style={styles.whatsIncluded} variant="b2-m">
        {includedTitle}
      </StyledText>
      <FastImage
        resizeMode="contain"
        source={require('@images/match-recommendation-screen/heart-divider-blue.webp')}
        style={styles.heartDivider}
      />
    </View>
  );
};
