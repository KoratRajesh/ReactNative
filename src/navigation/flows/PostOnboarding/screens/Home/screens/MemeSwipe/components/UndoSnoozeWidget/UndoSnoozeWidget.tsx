import { View } from 'react-native';
import styles from './styles';
import { Props } from './types';
import { HighlightedText, UndoIcon } from '@components';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '@foundation';
import FastImage from '@d11/react-native-fast-image';

const UndoSnoozeWidget = ({ name = 'Ritvik' }: Props) => {
  return (
    <View style={styles.wrapper}>
      <LinearGradient
        colors={['#0E5E91', '#0D3B5C']}
        style={styles.bgGradient}
      />
      <HighlightedText
        exactMatch
        color={colors.background.tidalGreen}
        colorVariant="b2-m"
        coloredWords={[name]}
        normalColor={colors.common.white}
        style={{ flex: 1 }}
        text={`Snoozed by mistake? Undo the snooze and see ${name} again.`}
        variant="b2-m"
      />
      <View>
        <FastImage
          resizeMode="cover"
          style={styles.image}
          source={{
            uri: 'https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_5302beb3-88be-4522-9579-fe1f72f1ad84.jpg',
          }}
        />
        <View style={styles.undoIconWrap}>
          <UndoIcon size={10} />
        </View>
      </View>
    </View>
  );
};

export default UndoSnoozeWidget;
