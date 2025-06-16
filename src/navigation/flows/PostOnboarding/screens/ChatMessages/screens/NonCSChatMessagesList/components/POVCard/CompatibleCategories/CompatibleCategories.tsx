import { HeartIcon, StyledText } from '@components';

import { IPov } from '@api/v3/matches/types';
import { View } from 'react-native';
import { colors } from '@foundation';

type Props = {
  card: IPov;
};
const CompatibleCategories = ({ card }: Props) => {
  if (!card) return null;
  const tags = card?.cardDetails?.compatibleTags?.tags;
  return (
    <View
      style={{
        flexWrap: 'wrap',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        alignContent: 'center',
        gap: 12,
        height: 52,
        paddingHorizontal: 12,
      }}
    >
      {tags?.map((a, index) => {
        return (
          <View
            key={a}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <StyledText variant="b2-b">{a}</StyledText>
            {index === tags.length - 1 ? null : (
              <HeartIcon
                isFilled
                color={colors.monoVariants.chillGrey_3}
                fillColor={colors.monoVariants.chillGrey_3}
                size={12}
              />
            )}
          </View>
        );
      })}
    </View>
  );
};

export default CompatibleCategories;
