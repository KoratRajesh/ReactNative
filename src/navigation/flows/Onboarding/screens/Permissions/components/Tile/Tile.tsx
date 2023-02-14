import { View } from 'react-native';
import { StyledText, Switch } from '@schmoozedating/oasis';

import styles from './styles';

import { Props } from './types';

const Tile = ({ description, isEnabled, title, onChange }: Props) => {
  return (
    <View style={styles.wrapper}>
      <View style={styles.contentWrapper}>
        <StyledText style={styles.title} variant="h4">
          {title}
        </StyledText>
        <StyledText style={styles.description} variant="b2-m">
          {description}
        </StyledText>
      </View>

      <Switch isSelected={isEnabled} onChange={onChange} />
    </View>
  );
};

export default Tile;
