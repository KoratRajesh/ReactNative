import { View, Pressable } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import {
  ArrowIcon,
  HighlightedText,
  InfoIcon,
  PrimaryButton,
  Show,
  StyledText,
} from '@components';
import { borderRadii, colors } from '@foundation';
import { Props } from './types';
import styles from './styles';

const CurrentLocationModal = ({ onDismiss }: Props) => {
  const title = 'Bangalore, KA, IN'; //'Your current match location is Delhi';
  const subTitle = 'Your match location is updated successfully!'; //Your current match location is Delhi
  const buttonLabel = 'Start swiping'; //Contiue
  const showNoChange = false;
  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.bgWrapper} onPress={onDismiss} />
      <View style={styles.innerWrapper}>
        <View
          style={{
            backgroundColor: colors.primary.blueShadesBlue_10,
            padding: 16,
            alignSelf: 'center',
            borderRadius: borderRadii.full,
          }}
        >
          <FastImage
            resizeMode="contain"
            source={require('@images/common/match-location.webp')}
            style={styles.matchLocation}
          />
        </View>
        <View style={styles.infoView}>
          <HighlightedText
            color={colors.primary.yaleBlue}
            colorVariant="h3"
            coloredWords={['Bangalore, KA, IN']}
            normalColor={colors.typography.vampireBlack}
            text={title}
            variant="h3"
            style={{
              color: colors.typography.vampireBlack,
              textAlign: 'center',
            }}
          />
          <StyledText style={{ textAlign: 'center' }}>{subTitle}</StyledText>
        </View>
        <View style={{ gap: 12 }}>
          <PrimaryButton label={buttonLabel} size="lg" />
          <Show
            when={showNoChange}
            fallback={
              <View
                style={{
                  flexDirection: 'row',
                  gap: 4,
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <StyledText style={{ color: colors.primary.yaleBlue }}>
                  No, change location
                </StyledText>
                <ArrowIcon color={colors.typography.onyx} size={14} />
              </View>
            }
          >
            <View
              style={{
                flexDirection: 'row',
                gap: 4,
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <InfoIcon color={colors.typography.onyx} size={12} />
              <StyledText variant="c1-m">You can change it anytime</StyledText>
            </View>
          </Show>
        </View>
      </View>
    </View>
  );
};

export default CurrentLocationModal;
