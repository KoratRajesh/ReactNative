import { View } from 'react-native';

import { HighlightedText, Show, StyledText, Switch } from '@components';

import styles from './styles';

import type { Props } from './types';
import { colors } from '@foundation';

const Tile = ({ description, isEnabled, title, onChange, icon }: Props) => {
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
          color={colors.primary.yaleBlue}
          colorVariant="h4"
          coloredWords={['my profile', 'Schmooze memeverse']}
          normalColor={colors.typography.onyx}
          text={title}
          variant="h4"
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
