import { BaseButton, PreferenceIcon, StyledText } from '@components';
import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import styles from './styles';
import { colors } from '@foundation';

const MemePreferenceIntervention = ({ onClickSetPreference }) => {
  return (
    <Pressable style={styles.outerWrapper}>
      <View style={styles.contentWrapper}>
        <FastImage
          resizeMode="contain"
          source={require('@images/interventions/meme-pref.webp')}
          style={styles.imageTile}
        />
        <StyledText style={styles.infoText} variant="b1-m">
          We’ve update the meme preference list. Update for best meme experience
        </StyledText>
        <View
          style={{
            width: '100%',
          }}
        >
          <BaseButton
            icon={<PreferenceIcon color={colors.common.white} />}
            label="Set meme preference"
            size="lg"
            onPress={onClickSetPreference}
          />
        </View>
      </View>
    </Pressable>
  );
};

export default MemePreferenceIntervention;
