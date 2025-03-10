import { View } from 'react-native';

import { HighlightedText, Show, StyledText, Switch } from '@components';

import styles from './styles';

import type { Props } from './types';
import { colors } from '@foundation';

const Tile = ({
  description,
  isEnabled,
  title,
  onChange,
  icon,
  scope,
}: Props) => {
  const hasDescription = description.length > 0;
  return (
    <View style={styles.wrapper}>
      <View
        style={[styles.iconWrapper, hasDescription ? styles.iconAlign : {}]}
      >
        {icon}
      </View>
      <View style={styles.contentWrapper}>
        <HighlightedText
          key={title}
          color={colors.primary.blueShadesBlue_4}
          colorVariant="h4"
          normalColor={colors.common.black}
          text={title}
          variant="h4"
          coloredWords={
            scope === 'global' ? ['my profile', 'Schmooze memeverse'] : []
          }
        />
        <Show when={hasDescription}>
          <StyledText style={styles.description} variant="b2-m">
            {description}
          </StyledText>
        </Show>
      </View>
      <Switch
        isSelected={isEnabled}
        variant="experimental"
        onChange={onChange}
      />
    </View>
  );
};

export default Tile;
