import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Alert, Image, StyleSheet } from 'react-native';
import ImagePicker from 'react-native-image-crop-picker';
import { MobileFaceNet, FaceComparisonResult } from '../modules';
import { testMobileFaceNetConnectivity, testMobileFaceNet } from '../utils/testMobileFaceNet';

const FaceComparisonExample: React.FC = () => {
  const [image1Uri, setImage1Uri] = useState<string | null>(null);
  const [image2Uri, setImage2Uri] = useState<string | null>(null);
  const [comparisonResult, setComparisonResult] = useState<FaceComparisonResult | null>(null);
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
      const result = await MobileFaceNet.compare(`file://${image1Uri}`, `file://${image2Uri}`);
      setComparisonResult(result);
      
      Alert.alert(
        'Comparison Result',
        `Similarity: ${(result.similarity * 100).toFixed(2)}%\nMatch: ${result.isMatch ? 'Yes' : 'No'}\n\n(Uses MobileFaceNet.compareAsync with face detection)`,
        [{ text: 'OK' }]
      );
    } catch (error) {
      Alert.alert('Error', `Failed to compare faces: ${error}`);
    } finally {
      setIsComparing(false);
    }
  };

  const testConnectivity = async () => {
    try {
      const success = await testMobileFaceNetConnectivity();
      if (success) {
        Alert.alert('Connectivity Test Successful', 'MobileFaceNet module is loaded and accessible!');
      } else {
        Alert.alert('Connectivity Test Failed', 'There was an issue accessing the module');
      }
    } catch (error) {
      Alert.alert('Connectivity Test Error', `Failed to test connectivity: ${error}`);
    }
  };

  const testWithSampleImages = async () => {
    try {
      const success = await testMobileFaceNet();
      if (success) {
        Alert.alert('Sample Test Successful', 'MobileFaceNet integration is working with sample images!');
      } else {
        Alert.alert('Sample Test Failed', 'There was an issue with the face comparison');
      }
    } catch (error) {
      Alert.alert('Sample Test Error', `Integration test failed: ${error}`);
    }
  };

  const reset = () => {
    setImage1Uri(null);
    setImage2Uri(null);
    setComparisonResult(null);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Face Comparison with Detection</Text>
      <Text style={styles.subtitle}>Uses MobileFaceNet.compareAsync method</Text>
      
      <View style={styles.testButtonContainer}>
        <TouchableOpacity style={styles.testButton} onPress={testConnectivity}>
          <Text style={styles.testButtonText}>Test Connectivity</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.testButton2} onPress={testWithSampleImages}>
          <Text style={styles.testButtonText}>Test with Samples</Text>
        </TouchableOpacity>
      </View>
      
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
          {isComparing ? 'Comparing...' : 'Compare Faces (with Detection)'}
        </Text>
      </TouchableOpacity>

      {comparisonResult && (
        <View style={styles.resultContainer}>
          <Text style={styles.resultTitle}>Result:</Text>
          <Text style={styles.resultText}>
            Similarity: {(comparisonResult.similarity * 100).toFixed(2)}%
          </Text>
          <Text style={[
            styles.resultText,
            comparisonResult.isMatch ? styles.matchText : styles.noMatchText
          ]}>
            Match: {comparisonResult.isMatch ? 'Yes' : 'No'}
          </Text>
          <Text style={styles.infoText}>
            ✨ Includes automatic face detection and cropping
          </Text>
        </View>
      )}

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
    marginBottom: 5,
    color: '#333',
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 20,
    color: '#666',
    fontStyle: 'italic',
  },
  testButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  testButton: {
    backgroundColor: '#28a745',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
    flex: 1,
    marginRight: 10,
  },
  testButton2: {
    backgroundColor: '#17a2b8',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
    flex: 1,
    marginLeft: 10,
  },
  testButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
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
    color: '#666',
  },
  matchText: {
    color: '#4CAF50',
    fontWeight: '600',
  },
  noMatchText: {
    color: '#F44336',
    fontWeight: '600',
  },
  infoText: {
    fontSize: 12,
    color: '#007AFF',
    fontStyle: 'italic',
    marginTop: 10,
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