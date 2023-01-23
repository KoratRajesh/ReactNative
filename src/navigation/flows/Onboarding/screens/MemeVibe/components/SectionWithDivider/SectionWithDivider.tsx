import { View } from 'react-native';

import {
  BidirectionalGapContainer,
  Chip,
  Divider,
  StyledText,
} from '@components';

import styles from './styles';
import { dimensions } from '@foundation';

import { Props } from './types';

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
      <Divider />
      <StyledText style={styles.title} variant="b1-m">
        {title}
      </StyledText>

      {/* TODO: Add separate row gap and column gap when gap support is available. */}
      <BidirectionalGapContainer gap={dimensions[4]}>
        {renderedSeeds}
      </BidirectionalGapContainer>
    </View>
  );
};

export default SectionWithDivider;
