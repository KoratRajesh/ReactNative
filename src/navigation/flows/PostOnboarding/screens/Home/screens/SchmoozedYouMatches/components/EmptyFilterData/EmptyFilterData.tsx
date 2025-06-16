import { View } from 'react-native';
import { BaseButton, HighlightedText, StyledText } from '@components';
import styles from './styles';
import { Props } from './types';
import FastImage from '@d11/react-native-fast-image';
import { colors } from '@foundation';

const EmptyFilterData = ({
  onTapExploreNow,
  title,
  subtitle,
  highlightWord,
}: Props) => {
  return (
    <View style={styles.wrapper}>
      <View>
        <FastImage
          resizeMode="contain"
          source={require('@images/UGCFlow/cat-box.webp')}
          style={styles.catBox}
        />
        <View style={styles.infoWrap}>
          <HighlightedText
            key={`${title}-${subtitle}`}
            color={colors.primary.yaleBlue}
            colorVariant="h3"
            coloredWords={[highlightWord]}
            normalColor={colors.typography.vampireBlack}
            style={styles.titleText}
            text={title}
            variant="h3"
          />
          <StyledText style={styles.subtitleText} variant="b1-m">
            {subtitle}
          </StyledText>
        </View>
      </View>
      <View style={styles.buttonWrap}>
        <BaseButton label="Explore now" onPress={onTapExploreNow} />
      </View>
    </View>
  );
};

export default EmptyFilterData;
