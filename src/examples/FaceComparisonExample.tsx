import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Alert, Image, StyleSheet, ScrollView } from 'react-native';
import ImagePicker from 'react-native-image-crop-picker';
import { MobileFaceNet, FaceComparisonResult } from '../modules';

const FaceComparisonExample: React.FC = () => {
  const [image1Uri, setImage1Uri] = useState<string | null>(null);
  const [image2Uri, setImage2Uri] = useState<string | null>(null);
  const [comparisonResult, setComparisonResult] = useState<FaceComparisonResult[] | null>(null);
  const [isComparing, setIsComparing] = useState(false);

  const selectImage = (imageNumber: 1 | 2) => {
    ImagePicker.openPicker({
      width: 300,
      height: 300,
      cropping: false,
      mediaType: 'photo',
      compressImageQuality: 0.8,
    }).then(image => {
      if (imageNumber === 1) {
        setImage1Uri(image.path);
      } else {
        setImage2Uri(image.path);
      }
    }).catch(error => {
      if (error.code !== 'E_PICKER_CANCELLED') {
        Alert.alert('Error', 'Failed to select image');
      }
    });
  };

  const compareFaces = async () => {
    if (!image1Uri || !image2Uri) {
      Alert.alert('Error', 'Please select both images');
      return;
    }

    setIsComparing(true);
    try {
      var result = await MobileFaceNet.compare(`file://${image1Uri}`, `file://${image2Uri}`);
      if(Array.isArray(result)){
        result = result.map(item=>{
          item['finalScore'] = Number(item.similarity||0)+Number(item.totalScore||0)
          return item
        })
        result?.sort((a,b)=>(b.finalScore||0)-(a.finalScore||0));
      }
      setComparisonResult(result);
    } catch (error) {
      console.log('error', error);
      Alert.alert('Error', `Failed to compare faces: ${error}`);
    } finally {
      setIsComparing(false);
    }
  };

  const reset = () => {
    setImage1Uri(null);
    setImage2Uri(null);
    setComparisonResult(null);
  };
  console.log('comparisonResult', comparisonResult);
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Face Comparison Example</Text>
      
      <View style={styles.imageContainer}>
        <View style={styles.imageSection}>
          <Text style={styles.imageLabel}>Image 1</Text>
          <TouchableOpacity
            style={styles.imagePicker}
            onPress={() => selectImage(1)}
          >
            {image1Uri ? (
              <Image source={{ uri: `file://${image1Uri}` }} style={styles.image} />
            ) : (
              <Text style={styles.imagePickerText}>Tap to select image</Text>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.imageSection}>
          <Text style={styles.imageLabel}>Image 2</Text>
          <TouchableOpacity
            style={styles.imagePicker}
            onPress={() => selectImage(2)}
          >
            {image2Uri ? (
              <Image source={{ uri: `file://${image2Uri}` }} style={styles.image} />
            ) : (
              <Text style={styles.imagePickerText}>Tap to select image</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>

      <TouchableOpacity
        style={[styles.button, (!image1Uri || !image2Uri || isComparing) && styles.buttonDisabled]}
        onPress={compareFaces}
        disabled={!image1Uri || !image2Uri || isComparing}
      >
        <Text style={styles.buttonText}>
          {isComparing ? 'Comparing...' : 'Compare Faces'}
        </Text>
      </TouchableOpacity>
      <Text>{">0<=1 is valid"}</Text>
      <Text>{"-2 no face detected"}</Text>
      <Text>{"-1 bitmap not loaded"}</Text>
            <ScrollView>
              
      {Array.isArray(comparisonResult) && comparisonResult.map((result, index) => {
        return (
          <ScrollView horizontal={true} style={{marginTop:16}}>
        <View key={index} style={{flexDirection:'row', justifyContent:'space-between',marginTop:16,alignItems:'center'}}>
          <Image source={{ uri: `file://${result.providedImage||""}` }} style={{width:100, height:100,borderRadius:12,resizeMode:'contain'}} resizeMode='contain' />
          <View>
          <Text style={styles.resultText}>{Number(result.finalScore||0).toFixed(3)}</Text>
          </View>
          <Image source={{ uri: `file://`+result.galleryImage }} style={{width:100, height:100,borderRadius:12,resizeMode:'contain'}} resizeMode='contain' />
          <Image source={{ uri: result.actualGalleryImage }} style={{width:100, height:100,borderRadius:12,resizeMode:'contain'}} resizeMode='contain' />
        </View>
        </ScrollView>
      )})}
      </ScrollView>
      <TouchableOpacity style={styles.resetButton} onPress={reset}>
        <Text style={styles.resetButtonText}>Reset</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 30,
    color: '#333',
  },
  imageContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  imageSection: {
    flex: 1,
    marginHorizontal: 10,
  },
  imageLabel: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 10,
    color: '#666',
  },
  imagePicker: {
    height: 150,
    backgroundColor: '#e0e0e0',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#ccc',
    borderStyle: 'dashed',
  },
  image: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
  },
  imagePickerText: {
    color: '#666',
    fontSize: 14,
    textAlign: 'center',
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 20,
  },
  buttonDisabled: {
    backgroundColor: '#cccccc',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  resultContainer: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  resultTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  resultText: {
    fontSize: 16,
    marginBottom: 5,
    color: '#000',
    fontWeight:'bold'
  },
  matchText: {
    color: '#4CAF50',
    fontWeight: '600',
  },
  noMatchText: {
    color: '#F44336',
    fontWeight: '600',
  },
  resetButton: {
    backgroundColor: '#FF6B6B',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  resetButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default FaceComparisonExample; 