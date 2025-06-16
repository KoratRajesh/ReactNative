import { DeleteIcon, Divider, Show, StyledText } from '@components';
import { Pressable, View } from 'react-native';

import FastImage from '@d11/react-native-fast-image';
import { Props } from './types';
import camelise from 'camelize';
import { colors } from '@foundation';
import { useFetchAIConsumedProducts } from '@hooks';
import { useMemo } from 'react';

const MoreOptionsBottomSheet = ({
  onPressChangePersona,
  onPressAllGifts,
  clearChat,
  botType,
}: Props) => {
  const { data } = useFetchAIConsumedProducts();
  const consumedItems = useMemo(() => {
    if (!data || !botType) return [];
    const items =
      data[camelise(botType) as 'cupid' | 'rant' | 'roast' | 'sexualWellness'];
    return items;
  }, [botType, data]);
  return (
    <View
      style={{
        padding: 20,
        gap: 12,
      }}
    >
      <Show when={botType != 'cupid'}>
        <>
          <OptionTile
            text={'Change persona'}
            icon={
              <FastImage
                source={require('@images/ai-bot-screen/persona-icon.webp')}
                style={{
                  height: 16,
                  width: 16,
                }}
              />
            }
            onPress={onPressChangePersona}
          />
          <Divider color={colors.divider.dividerWhiteDiv} />
        </>
      </Show>
      <Show when={consumedItems.some((item) => item.count > 0)}>
        <>
          <OptionTile
            text={'All Gifts'}
            icon={
              <FastImage
                source={require('@images/ai-bot-screen/reward.webp')}
                style={{
                  height: 16,
                  width: 16,
                }}
              />
            }
            onPress={onPressAllGifts}
          />
          <Divider color={colors.divider.dividerWhiteDiv} />
        </>
      </Show>
      <OptionTile
        text={'Clear all chats'}
        icon={
          <DeleteIcon
            color={colors.primary.yaleBlue}
            size={18}
            strokeWidth={2}
          />
        }
        onPress={clearChat}
      />
    </View>
  );
};

const OptionTile = ({ onPress, icon, text }) => {
  return (
    <Pressable
      style={{
        flexDirection: 'row',
        gap: 8,
      }}
      onPress={onPress}
    >
      {icon}
      <StyledText
        style={{
          color: colors.typography.vampireBlack,
        }}
      >
        {text}
      </StyledText>
    </Pressable>
  );
};

export default MoreOptionsBottomSheet;
