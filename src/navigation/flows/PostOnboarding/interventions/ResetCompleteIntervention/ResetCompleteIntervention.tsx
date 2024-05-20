import { BaseButton, EditIcon, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { useUserDetailsQuery } from '@hooks';
import { convertBase100ToHex } from '@utils';
import { Dimensions, Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';

const ResetCompleteIntervention = ({ onPressSelectVibe }) => {
  const { data: userMedia } = useUserDetailsQuery({
    select: (data) => data.userMedia,
  });
  return (
    <Pressable
      style={{
        flex: 1,
        backgroundColor:
          colors._newColors.common.black + convertBase100ToHex(60),
      }}
      onPress={() => {
        // onDismiss();
      }}
    >
      <View
        style={{
          width: Dimensions.get('screen').width - 40,
          borderRadius: 20,
          gap: 12,
          padding: 16,
          backgroundColor: colors._newColors.common.white,
          left: 20,
          bottom: 40,
          position: 'absolute',
          alignItems: 'center',
        }}
      >
        <FastImage
          source={{ uri: userMedia ? userMedia[0].photoUrl : '' }}
          style={{
            height: dimensions[31],
            width: dimensions[31],
            borderRadius: 62,
          }}
        />
        <StyledText variant="h3">You’ve got a fresh start! 🎉</StyledText>
        <StyledText
          style={{
            textAlign: 'center',
            color: colors._newColors.typography.onyx,
          }}
        >
          Your compatibility score has been reset. You will be shown profiles
          based on memes you swipe from now.
        </StyledText>
        <View
          style={{
            padding: 12,
            borderRadius: 8,
            borderWidth: 1.2,
            borderColor: colors._newColors.greenShades.matchRecCard,
            backgroundColor: colors._newColors.greenShades.matchRecCard,
            marginVertical: 12,
          }}
        >
          <StyledText
            style={{
              color: colors._newColors.greenShades.gShadesGreen_3,
              textAlign: 'center',
            }}
          >
            ✨ Select the meme vibe to continue swiping memes
          </StyledText>
        </View>
        <View
          style={{
            width: '100%',
          }}
        >
          <BaseButton
            icon={<EditIcon />}
            label="Select meme vibe"
            onPress={onPressSelectVibe}
          />
        </View>
      </View>
    </Pressable>
  );
};

export default ResetCompleteIntervention;
