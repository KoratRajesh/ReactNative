import { View } from 'react-native';

import { Chip, StyledText, WavyDivider } from '@components';

import styles from './styles';

import type { Props } from './types';

const SectionWithDivider = ({
  title,
  seedList,
  selectedSeedList,
  onToggle,
}: Props) => {
  const renderedSeeds = seedList.map((seed) => {
    const isSelected = selectedSeedList.has(seed.id);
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
    <View>
      <WavyDivider />
      <StyledText style={styles.title} variant="b1-m">
        {title}
      </StyledText>

      <View style={styles.seedsWrapper}>{renderedSeeds}</View>
    </View>
  );
};

export default SectionWithDivider;
