import { View } from 'react-native';

import { Chip, StyledText } from '@components';

import styles from './styles';

import type { Props } from './types';

const TagSections = ({
  title,
  seedList,
  selectedSeedsMap,
  onToggle,
}: Props) => {
  const renderedSeeds = seedList.map((seed) => {
    const isSelected = selectedSeedsMap.has(seed.id);
    const toggleSeed = () => onToggle(seed);

    return (
      <Chip
        key={seed.id}
        isSelected={isSelected}
        label={seed.name}
        onChange={toggleSeed}
      />
    );
  });

  return (
    <View style={styles.wrapper}>
      <StyledText variant="h4">{title}</StyledText>
      <View style={styles.seedsWrapper}>{renderedSeeds}</View>
    </View>
  );
};

export default TagSections;
