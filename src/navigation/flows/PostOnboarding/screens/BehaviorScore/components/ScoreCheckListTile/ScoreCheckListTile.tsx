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
  title: { text: string; style?: StyleProp<TextStyle> }[],
  numberOfLines?: number,
  textColor?: string
) {
  const extraProps = numberOfLines ? { numberOfLines } : {};
  
  return (
      <StyledText
        {...extraProps}
        style={[styles.infoText, textColor?{ color: textColor }:{}]} 
        variant="b2-m"
      >
        {title.map((item, index) => (
          <StyledText key={index + item.text} style={[{color:textColor},item.style]} variant="b2-m">
            {item.text}
          </StyledText>
        ))}
      </StyledText>
  );
}
