import { View } from 'react-native';
import styles from './styles';
import { StyledText } from '@components';
import { GradientBorderCircle } from '../../../UserProfile/screens/UserProfileOverview/components';
import { colors } from '@foundation';
import { ScoreCheckListProps } from '../../types';

const ScoreCheckListTile = ({
  infoText,
  score,
  color,
  varient = 'grey',
}: ScoreCheckListProps) => {
  return (
    <View style={[styles.wrapper, styles[`${varient}Bg`]]}>
      <GradientBorderCircle
        backgroundColor={colors.common.white}
        score={score}
        textColor={color}
      />
      <StyledText style={styles.infoText} variant="b2-m">
        {infoText}
      </StyledText>
    </View>
  );
};

export default ScoreCheckListTile;
