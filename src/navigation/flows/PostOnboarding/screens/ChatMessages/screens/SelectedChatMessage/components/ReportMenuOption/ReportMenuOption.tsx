import { borderRadii, colors, dimensions } from '@foundation';
import { ReportIcon, StyledText } from '@components';

import MenuOption from '../MenuOption';
import { AIHelperCallbackEnum, type Props } from './types';
import { Dimensions, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import MagicWand from '@components/oasis/Icon/MagicWand';
const _colors = ["#03253A", "#093B5D"]
const start = { x: 0, y: 1 }
const locations = [0, 1]
const ReportMenuOption = ({ onPressReport, label, aiHelperCallback,type }: Props) => {
  const explainThisText = () => {
    aiHelperCallback?.(AIHelperCallbackEnum.EXPLAIN_TEXT)
  }
  const replyToMessage = () => {
    aiHelperCallback?.(AIHelperCallbackEnum.REPLY_TO_MESSAGE)
  }
  if(!aiHelperCallback || type !== 'text'){
    return <MenuOption
    label={label}
    labelColor={colors.semantics.cinnamonRed}
    icon={
      <ReportIcon color={colors.semantics.cinnamonRed} size={dimensions[4]} />
    }
    onPress={onPressReport}
  />
  }
  return (
    <View style={{alignItems:"center",justifyContent:"center"}}>
      <MenuOption
        iconPosition='left'
        label={label}
        labelColor={colors.semantics.cinnamonRed}
        icon={
          <View style={{marginRight:dimensions[2]}}><ReportIcon color={colors.semantics.cinnamonRed} size={dimensions[4]}  /></View>
        }
        onPress={onPressReport}
      />
        <View style={{ height: 2, backgroundColor: colors.divider.dividerWhiteDiv, width: "100%", marginBottom: dimensions[4]}} />
        <LinearGradient
          colors={_colors}
          locations={locations}
          start={start}
          style={{ alignItems: "center", justifyContent: "space-between", borderRadius: borderRadii.md,padding:dimensions[2] }}>
          <StyledText style={{ color: colors.typography.blueDivText }} >
            AI help!
          </StyledText>
          <View style={{ height: dimensions[2] }} />
          <View style={{flexDirection:"row",alignItems:"center",justifyContent:"space-between"}}>

       
          <LinearGradient
            colors={["#4A542A", "#768253", "#A0AC7C"]}
            end={{ x: 0, y: 0 }}
            locations={[0, 0.4992, 1]}
            start={{ x: 0, y: 1 }} // 0deg = bottom → top
            style={{
              padding: 1.2,
              minHeight: 80,
              borderRadius: borderRadii.md,
              width:Dimensions.get('window').width *0.3
            }}
          >
            <LinearGradient
              colors={_colors}
              locations={locations}
              start={start}
              style={{ flex: 1, padding: dimensions[3], borderRadius: borderRadii.md }}
            >
              <StyledText style={{ color: colors.greenShades.gShadesGreen_9 }} variant='b2-m' onPress={explainThisText}>
                Explain this text
              </StyledText>
              <LinearGradient
                colors={['#0D3B5C', '#0E5E91']}
                end={{ x: 0.5, y: 0 }}
                start={{ x: 0.5, y: 1 }}   // 0deg → bottom to top

                style={{ position: "absolute", bottom: dimensions[2], right: dimensions[2], padding: 2, borderRadius: borderRadii.full, overflow: "hidden" }}>
                <LinearGradient colors={_colors}
                  locations={locations}
                  start={start}
                  style={{
                    padding: dimensions[1],
                    borderRadius: borderRadii.full
                  }


                  }
                >
                  <MagicWand fillColor={colors.greenShades.gShadesGreen_9} size={0} strokeColor={colors.greenShades.gShadesGreen_9} strokeWidth={1} />
                </LinearGradient>
              </LinearGradient>
            </LinearGradient>
          </LinearGradient>



                  <View style={{width:dimensions[2]}} />
          <LinearGradient
            colors={["#4A542A", "#768253", "#A0AC7C"]}
            end={{ x: 0, y: 0 }}
            locations={[0, 0.4992, 1]}
            start={{ x: 0, y: 1 }} // 0deg = bottom → top
            style={{
              padding: 1.2,
              minHeight: 80,
              borderRadius: borderRadii.md
            }}
          >
            <LinearGradient
              colors={_colors}
              locations={locations}
              start={start}
              style={{ flex: 1, padding: dimensions[3], borderRadius: borderRadii.md,width:Dimensions.get('window').width *0.3 }}
            >
              <StyledText style={{ color: colors.greenShades.gShadesGreen_9 }} variant='b2-m' onPress={replyToMessage}> 
              Reply to her message?
              </StyledText>
              <LinearGradient
                colors={['#0D3B5C', '#0E5E91']}
                end={{ x: 0.5, y: 0 }}
                start={{ x: 0.5, y: 1 }}   // 0deg → bottom to top

                style={{ position: "absolute", bottom: dimensions[2], right: dimensions[2], padding: 2, borderRadius: borderRadii.full, overflow: "hidden" }}>
                <LinearGradient colors={_colors}
                  locations={locations}
                  start={start}
                  style={{
                    padding: dimensions[1],
                    borderRadius: borderRadii.full
                  }


                  }
                >
                  <MagicWand fillColor={colors.greenShades.gShadesGreen_9} size={0} strokeColor={colors.greenShades.gShadesGreen_9} strokeWidth={1} />
                </LinearGradient>
              </LinearGradient>
            </LinearGradient>
          </LinearGradient>
          </View>
        </LinearGradient>
        
    </View>
  );
};

export default ReportMenuOption;
