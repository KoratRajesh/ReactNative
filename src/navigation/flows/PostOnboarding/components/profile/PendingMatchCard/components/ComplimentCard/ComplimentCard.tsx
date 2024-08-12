import { View } from 'react-native';
import styles from './styles';
import FastImage from 'react-native-fast-image';
import { Show, StyledText } from '@components';
import type { Props } from './types';
import { colors } from '@foundation';

const ComplimentCard = ({ compliment }: Props) => {
  const imageStyles = {
    aspectRatio: compliment.section === 'ARTISTS' ? 2 / 3 : 1,
  };
  return (
    <View style={styles.wrapper}>
      <Show when={compliment.section === 'PROMPTS'}>
        <View
          style={{
            flexDirection: 'row',
            gap: 4,
            alignItems: 'center',
            paddingRight: 16,
          }}
        >
          <FastImage
            resizeMode="contain"
            source={require('@images/common/quoteBlue.webp')}
            style={{ height: 10, width: 16, transform: [{ scaleX: -1 }] }}
          />
          <StyledText
            ellipsizeMode="tail"
            numberOfLines={1}
            style={{ color: colors.primary.yaleBlue }}
            variant="b1-m"
          >
            {compliment.complimentedOnAsset.meta?.bio}
          </StyledText>
        </View>
      </Show>

      <View style={styles.innerWrapper}>
        <Show when={compliment.section !== 'PROMPTS'}>
          <FastImage
            source={{ uri: compliment.complimentedOnAsset.url }}
            style={[styles.image, imageStyles]}
          />
        </Show>
        <StyledText style={styles.complimentText} variant="b1-m">
          {/* {compliment.message} */}
          {`Study Design This study will employ a prospective, randomized controlled trial (RCT) design to evaluate the efficacy of jaw positioner appliances insa individuals with breathing. and`}
        </StyledText>
      </View>
    </View>
  );
};

export default ComplimentCard;
