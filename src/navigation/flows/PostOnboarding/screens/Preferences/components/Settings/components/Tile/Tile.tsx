import { View } from 'react-native';

import { StyledText, Switch } from '@components';

import styles from './styles';

import type { Props } from './types';

const Tile = ({ description, isEnabled, title, onChange, icon }: Props) => {
  return (
    <View style={styles.wrapper}>
      <View style={styles.iconWrapper}>{icon}</View>
      <View style={styles.contentWrapper}>
        <StyledText style={styles.title} variant="h4">
          {title}
        </StyledText>
        <StyledText style={styles.description} variant="b2-m">
          {description}
        </StyledText>
      </View>
      <Switch
        initialTransitionEnabled={false}
        isSelected={isEnabled}
        variant="experimental"
        onChange={onChange}
      />
    </View>
  );
};

export default Tile;
