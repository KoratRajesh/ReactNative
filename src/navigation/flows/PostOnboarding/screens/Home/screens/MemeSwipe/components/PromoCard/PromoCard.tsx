import { View } from 'react-native';
import { NeumorphicColoredButton, StyledText } from '@schmoozedating/oasis';
import { colors } from '@schmoozedating/oasis/foundation';

import CardFrame from '../CardFrame';
import CardContent from '../CardContent';

import styles from './styles';

import { Props } from './types';

const PromoCard = ({ data, isFirst }: Props) => {
  const isVideo = data.type === 'video';

  return (
    <CardFrame>
      {/* TODO: Replace hardcoded blurhash value with actual value. */}
      <CardContent
        blurhash="9JCZRy01"
        contentUrl={data.contentUrl}
        isVideo={isVideo}
        shouldPlayVideo={isFirst}
      />
      <View style={styles.actionBar}>
        {/* TODO: Add press listener */}
        <NeumorphicColoredButton color={colors.bluePurple}>
          <View style={styles.buttonContent}>
            <StyledText style={styles.buttonText} variant="b2-m">
              {data.promoData.label}
            </StyledText>
          </View>
        </NeumorphicColoredButton>
      </View>
    </CardFrame>
  );
};

export default PromoCard;
