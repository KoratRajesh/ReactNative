import { View } from 'react-native';

import { Show, StyledText, Switch } from '@components';

import styles from './styles';

import type { Props } from './types';

const Tile = ({
  description,
  isEnabled,
  title,
  onChange,
  icon,
  toggleEnabled = true,
}: Props) => {
  const hasDescription = description.length > 0;
  return (
    <View style={styles.wrapper}>
      <View
        style={[
          styles.iconWrapper,
          { alignSelf: hasDescription ? 'flex-start' : 'center' },
        ]}
      >
        {icon}
      </View>
      <View style={styles.contentWrapper}>
        <StyledText style={styles.title} variant="h4">
          {title}
        </StyledText>
        <Show when={hasDescription}>
          <StyledText style={styles.description} variant="b2-m">
            {description}
          </StyledText>
        </Show>
      </View>
      <Switch
        isEnabled={toggleEnabled}
        isSelected={isEnabled}
        variant="experimental"
        onChange={onChange}
      />
    </View>
  );
};

export default Tile;
