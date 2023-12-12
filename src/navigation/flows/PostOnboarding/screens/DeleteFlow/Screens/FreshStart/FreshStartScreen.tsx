import {
  ArrowIcon,
  BackWithShaftIcon,
  BaseButton,
  InfoIcon,
  ScreenFrame,
  StyledText,
  TextButton,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import { useResetAccountMutation } from '@hooks';
import { Alert } from 'react-native';

import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import styles from './styles';
import { Props } from './types';

const ICON_COLOR = '#6A8F00';

const FreshStartScreen = ({ navigation }: Props) => {
  const { top, bottom } = useSafeAreaInsets();
  const { mutateAsync } = useResetAccountMutation({});

  const onPressReset = () => {
    Alert.alert(
      'Are you sure you want to reset',
      'This action cannot be undone.',
      [
        {
          onPress: () => {
            console.log('dismissed');
          },
          text: 'Cancel',
        },
        {
          onPress: () => {
            mutateAsync({});
            navigation.navigate('FreshStartLoader');
          },
          text: 'Reset',
        },
      ]
    );
  };

  const wrapperStyle = {
    paddingBottom: Math.max(dimensions[10], bottom),
    paddingTop: Math.max(top, dimensions[14]),
    paddingHorizontal: dimensions[5],
    flex: 1,
  };

  return (
    <ScreenFrame>
      <View style={wrapperStyle}>
        <View style={styles.header}>
          <TopNavIconButton
            colorScheme="white"
            size="md"
            icon={
              <BackWithShaftIcon color={colors.tfBlue} size={dimensions[4]} />
            }
            onPress={() => {
              navigation.goBack();
            }}
          />
        </View>
        <View style={styles.outerWrapper}>
          <FastImage
            source={require('@gif/delete-screen/freshStart.gif')}
            style={{
              width: '100%',
              aspectRatio: 303 / 180,
            }}
          />
          <StyledText
            variant="h3"
            style={{
              textAlign: 'center',
            }}
          >
            To a new beginning! 🥂
          </StyledText>
          <StyledText
            style={{
              textAlign: 'center',
              color: colors.onyxBlue,
            }}
          >
            Do brush up your profile to match your new vibe, we’ll do the rest
            ;)
          </StyledText>
          <View style={styles.innerWrapper}>
            <View
              style={{
                justifyContent: 'flex-start',
                width: '100%',
              }}
            >
              <StyledText>✅ Keep</StyledText>
              <StyledText variant="b2-m">{`\u2022 Your profile section`}</StyledText>
            </View>
            <View
              style={{
                height: 2,
                backgroundColor: colors.divider1,
              }}
            />
            <View
              style={{
                justifyContent: 'flex-start',
                width: '100%',
              }}
            >
              <StyledText>🔄 Reset</StyledText>
              <StyledText variant="b2-m">{`\u2022 Your meme vibes`}</StyledText>
              <StyledText variant="b2-m">{`\u2022 Your matches`}</StyledText>
              <StyledText variant="b2-m">{`\u2022 Your Humor score`}</StyledText>
              <StyledText variant="b2-m">{`\u2022 Chatrooms`}</StyledText>
            </View>
          </View>
          <View style={styles.infoWrapper}>
            <InfoIcon color={ICON_COLOR} />
            <StyledText
              style={{
                color: colors.onyxBlue,
                flex: 1,
              }}
            >
              Once you start fresh, you might see some memes and profiles again
            </StyledText>
          </View>
          <BaseButton label="Reset now" onPress={onPressReset} />
          <View
            style={{
              alignSelf: 'center',
            }}
          >
            <TextButton
              colorScheme="red"
              icon={<ArrowIcon color={colors.cinnabarRed} />}
              label="No, delete my account"
              onPress={() => {
                console.log('delete account');
              }}
            />
          </View>
        </View>
      </View>
    </ScreenFrame>
  );
};

export default FreshStartScreen;
