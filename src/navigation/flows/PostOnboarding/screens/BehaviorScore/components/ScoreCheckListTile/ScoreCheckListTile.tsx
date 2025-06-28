import { StyleProp, TextStyle, View } from 'react-native';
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
  infoTextArray,
}: ScoreCheckListProps) => {
  return (
    <View style={[styles.wrapper, styles[`${varient}Bg`]]}>
      <GradientBorderCircle
        backgroundColor={colors.common.white}
        score={score}
        textColor={color}
      />
      {infoTextArray ? (
        getInfoTextArray(infoTextArray)
      ) : (
        <StyledText style={styles.infoText} variant="b2-m">
          {infoText}
        </StyledText>
      )}
    </View>
  );
};

export default ScoreCheckListTile;
export function getInfoTextArray(
  title: { text: string; style?: StyleProp<TextStyle> }[]
) {
  return (
    <View style={{ flex: 1 }}>
      <StyledText
        numberOfLines={2}
        style={{ textAlign: 'left', flex: 1 }}
        variant="b2-m"
      >
        {title.map((item, index) => (
          <StyledText key={index + item.text} style={item.style}>
            {item.text}
          </StyledText>
        ))}
      </StyledText>
    </View>
  );
}
