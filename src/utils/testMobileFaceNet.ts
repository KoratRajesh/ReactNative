import { MobileFaceNet } from '../modules';

/**
 * Simple connectivity test to verify MobileFaceNet module is loaded
 * This doesn't test actual face comparison but verifies the bridge is working
 */
export const testMobileFaceNetConnectivity = async () => {
  console.log('Testing MobileFaceNet module connectivity...');
  
  try {
    // Test basic module connectivity
    const threshold = MobileFaceNet.getDefaultThreshold();
    console.log('✅ Module connectivity successful. Default threshold:', threshold);
    return true;
  } catch (error) {
    console.error('❌ Module connectivity failed:', error);
    return false;
  }
};

/**
 * Test function with proper sized images (minimum 32x32 for ML Kit)
 * Uses actual PNG images encoded as base64
 */
export const testMobileFaceNet = async () => {
  console.log('Testing MobileFaceNet with properly sized images...');
  
  try {
    // Use actual 32x32 PNG images (simple colored squares)
    const redImage = getRedTestImage();
    const blueImage = getBlueTestImage();
    
    console.log('Testing basic comparison with 32x32 test images...');
    const result = await MobileFaceNet.compare(redImage, blueImage);
    console.log('✅ Basic comparison successful:', result);
    
    console.log('Testing similarity score only...');
    const similarity = await MobileFaceNet.getSimilarityScore(redImage, blueImage);
    console.log('✅ Similarity score successful:', similarity);
    
    console.log('Testing custom threshold...');
    const customResult = await MobileFaceNet.compareWithThreshold(redImage, blueImage, 0.9);
    console.log('✅ Custom threshold successful:', customResult);
    
    console.log('Default threshold:', MobileFaceNet.getDefaultThreshold());
    
    console.log('🎉 All MobileFaceNet tests passed!');
    return true;
  } catch (error) {
    console.error('❌ MobileFaceNet test failed:', error);
    return false;
  }
};

/**
 * Get a red 32x32 PNG image as base64 data URL
 * This is a valid, minimal PNG image
 */
function getRedTestImage(): string {
  // Simple 32x32 transparent PNG (will appear as white/transparent)
  const base64 = 'iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAABHNCSVQICAgIfAhkiAAAAAlwSFlzAAAAdgAAAHYBTnsmCAAAABl0RVh0U29mdHdhcmUAd3d3Lmlua3NjYXBlLm9yZ5vuPBoAAAANSURBVFiF7cEBAQAAAIIg/q9uiQoAAHwGCQgAAa3RDsUAAAAASUVORK5CYII=';
  return `data:image/png;base64,${base64}`;
}

/**
 * Get a blue 32x32 PNG image as base64 data URL
 * This is a valid, minimal PNG image
 */
function getBlueTestImage(): string {
  // Same simple 32x32 transparent PNG for now (testing decode first)
  const base64 = 'iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAABHNCSVQICAgIfAhkiAAAAAlwSFlzAAAAdgAAAHYBTnsmCAAAABl0RVh0U29mdHdhcmUAd3d3Lmlua3NjYXBlLm9yZ5vuPBoAAAANSURBVFiF7cEBAQAAAIIg/q9uiQoAAHwGCQgAAa3RDsUAAAAASUVORK5CYII=';
  return `data:image/png;base64,${base64}`;
}

/**
 * Test with actual image URIs (call this with real image paths)
 */
export const testMobileFaceNetWithImages = async (imagePath1: string, imagePath2: string) => {
  console.log('Testing MobileFaceNet with real images...');
  
  try {
    const result = await MobileFaceNet.compare(imagePath1, imagePath2);
    console.log('Face comparison result:', result);
    console.log(`Similarity: ${(result.similarity * 100).toFixed(2)}%`);
    console.log(`Match: ${result.isMatch ? 'Yes' : 'No'}`);
    return result;
  } catch (error) {
    console.error('Face comparison failed:', error);
    throw error;
  }
}; 