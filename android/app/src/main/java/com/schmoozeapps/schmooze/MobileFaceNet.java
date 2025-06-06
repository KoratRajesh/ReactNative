package com.schmoozeapps.schmooze;

import android.content.res.AssetFileDescriptor;
import android.content.res.AssetManager;
import android.graphics.Bitmap;
import com.google.mlkit.vision.common.InputImage;
import com.google.mlkit.vision.face.Face;
import com.google.mlkit.vision.face.FaceDetection;
import com.google.mlkit.vision.face.FaceDetector;
import com.google.mlkit.vision.face.FaceDetectorOptions;
import org.tensorflow.lite.Interpreter;

import java.io.FileInputStream;
import java.io.IOException;
import java.nio.MappedByteBuffer;
import java.nio.channels.FileChannel;
import java.util.Arrays;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Face comparison using MobileFaceNet
 */
public class MobileFaceNet {
    private static final String MODEL_FILE = "MobileFaceNet.tflite";
    public static final int INPUT_IMAGE_SIZE = 112; // Input size for MobileFaceNet
    public static final float THRESHOLD = 0.65f; // Cosine similarity threshold (tuned for MobileFaceNet)

    private final Interpreter interpreter;
    private final FaceDetector faceDetector;
    private final ExecutorService executor = Executors.newSingleThreadExecutor();

    public MobileFaceNet(AssetManager assetManager) throws IOException {
        // Initialize TFLite Interpreter with CPU-only processing for reliability
        Interpreter.Options options = new Interpreter.Options();
        options.setNumThreads(4);
        options.setUseNNAPI(false); // Disable NNAPI for compatibility
        
        interpreter = new Interpreter(loadModelFile(assetManager, MODEL_FILE), options);

        // Initialize ML Kit Face Detector
        FaceDetectorOptions detectorOptions = new FaceDetectorOptions.Builder()
                .setPerformanceMode(FaceDetectorOptions.PERFORMANCE_MODE_FAST)
                .setLandmarkMode(FaceDetectorOptions.LANDMARK_MODE_NONE)
                .setClassificationMode(FaceDetectorOptions.CLASSIFICATION_MODE_NONE)
                .build();
        faceDetector = FaceDetection.getClient(detectorOptions);
    }

    public interface FaceComparisonCallback {
        void onResult(boolean isSamePerson, float similarity);
        void onError(Exception e);
    }

    /**
     * Compare two images asynchronously
     */
    public void compareAsync(Bitmap bitmap1, Bitmap bitmap2, FaceComparisonCallback callback) {
        executor.execute(() -> {
            try {
                // Detect and crop faces
                Bitmap face1 = detectAndCropFace(bitmap1);
                Bitmap face2 = detectAndCropFace(bitmap2);
                if (face1 == null || face2 == null) {
                    callback.onError(new Exception("Face detection failed in one or both images"));
                    return;
                }

                // Compare faces
                float similarity = compare(face1, face2);
                callback.onResult(similarity > THRESHOLD, similarity);
            } catch (Exception e) {
                callback.onError(e);
            }
        });
    }

    /**
     * Compare two pre-cropped face images
     */
    private float compare(Bitmap bitmap1, Bitmap bitmap2) {
        Bitmap bitmapScale1 = Bitmap.createScaledBitmap(bitmap1, INPUT_IMAGE_SIZE, INPUT_IMAGE_SIZE, true);
        Bitmap bitmapScale2 = Bitmap.createScaledBitmap(bitmap2, INPUT_IMAGE_SIZE, INPUT_IMAGE_SIZE, true);

        float[][][][] datasets = getTwoImageDatasets(bitmapScale1, bitmapScale2);
        float[][] embeddings = new float[2][192];
        interpreter.run(datasets, embeddings);
        l2Normalize(embeddings, 1e-10);
        float similarity = evaluate(embeddings);
        System.out.println(">> Cosine Similarity: " + similarity);
        return similarity;
    }

    /**
     * Compute cosine similarity between two embeddings
     */
    private float evaluate(float[][] embeddings) {
        float[] embeddings1 = embeddings[0];
        float[] embeddings2 = embeddings[1];

        float dotProduct = 0f;
        float norm1 = 0f;
        float norm2 = 0f;
        for (int i = 0; i < embeddings1.length; i++) {
            dotProduct += embeddings1[i] * embeddings2[i];
            norm1 += embeddings1[i] * embeddings1[i];
            norm2 += embeddings2[i] * embeddings2[i];
        }
        norm1 = (float) Math.sqrt(Math.max(norm1, 1e-10));
        norm2 = (float) Math.sqrt(Math.max(norm2, 1e-10));
        return dotProduct / (norm1 * norm2);
    }

    /**
     * Convert two images to normalized input data
     */
    private float[][][][] getTwoImageDatasets(Bitmap bitmap1, Bitmap bitmap2) {
        Bitmap[] bitmaps = {bitmap1, bitmap2};
        int[] ddims = {bitmaps.length, INPUT_IMAGE_SIZE, INPUT_IMAGE_SIZE, 3};
        float[][][][] datasets = new float[ddims[0]][ddims[1]][ddims[2]][ddims[3]];

        for (int i = 0; i < ddims[0]; i++) {
            datasets[i] = normalizeImage(bitmaps[i]);
        }
        return datasets;
    }

    /**
     * Normalize a single image
     */
    private float[][][] normalizeImage(Bitmap bitmap) {
        int h = bitmap.getHeight();
        int w = bitmap.getWidth();
        float[][][] floatValues = new float[h][w][3];

        float imageMean = 127.5f;
        float imageStd = 128;

        int[] pixels = new int[h * w];
        bitmap.getPixels(pixels, 0, w, 0, 0, w, h);
        for (int i = 0; i < h; i++) {
            for (int j = 0; j < w; j++) {
                final int val = pixels[i * w + j];
                float r = (((val >> 16) & 0xFF) - imageMean) / imageStd;
                float g = (((val >> 8) & 0xFF) - imageMean) / imageStd;
                float b = ((val & 0xFF) - imageMean) / imageStd;
                float[] arr = {r, g, b};
                floatValues[i][j] = arr;
            }
        }
        return floatValues;
    }

    /**
     * Detect and crop face from an image using ML Kit
     */
    private Bitmap detectAndCropFace(Bitmap bitmap) {
        InputImage image = InputImage.fromBitmap(bitmap, 0);
        final Bitmap[] croppedBitmap = {null};

        try {
            faceDetector.process(image)
                    .addOnSuccessListener(faces -> {
                        if (!faces.isEmpty()) {
                            Face face = faces.get(0); // Assume one face per image
                            int left = Math.max(face.getBoundingBox().left, 0);
                            int top = Math.max(face.getBoundingBox().top, 0);
                            int width = Math.min(face.getBoundingBox().width(), bitmap.getWidth() - left);
                            int height = Math.min(face.getBoundingBox().height(), bitmap.getHeight() - top);
                            croppedBitmap[0] = Bitmap.createBitmap(bitmap, left, top, width, height);
                        }
                    })
                    .addOnFailureListener(e -> {
                        System.out.println("Face detection failed: " + e.getMessage());
                        croppedBitmap[0] = null;
                    })
                    .addOnCompleteListener(task -> {});
            // Wait briefly for synchronous-like behavior in async context
            Thread.sleep(100); // Not ideal; consider async handling in production
        } catch (Exception e) {
            System.out.println("Error in face detection: " + e.getMessage());
        }
        return croppedBitmap[0];
    }

    /**
     * Load TFLite model from assets
     */
    private static MappedByteBuffer loadModelFile(AssetManager assetManager, String modelPath) throws IOException {
        AssetFileDescriptor fileDescriptor = assetManager.openFd(modelPath);
        FileInputStream inputStream = new FileInputStream(fileDescriptor.getFileDescriptor());
        FileChannel fileChannel = inputStream.getChannel();
        long startOffset = fileDescriptor.getStartOffset();
        long declaredLength = fileDescriptor.getDeclaredLength();
        return fileChannel.map(FileChannel.MapMode.READ_ONLY, startOffset, declaredLength);
    }

    /**
     * L2 normalize embeddings
     */
    private static void l2Normalize(float[][] embeddings, double epsilon) {
        for (int i = 0; i < embeddings.length; i++) {
            float squareSum = 0;
            for (int j = 0; j < embeddings[i].length; j++) {
                squareSum += Math.pow(embeddings[i][j], 2);
            }
            float xInvNorm = (float) Math.sqrt(Math.max(squareSum, epsilon));
            for (int j = 0; j < embeddings[i].length; j++) {
                embeddings[i][j] = embeddings[i][j] / xInvNorm;
            }
        }
    }

    /**
     * Inspect model input/output shapes for debugging
     */
    public void inspectModel() {
        for (int i = 0; i < interpreter.getInputTensorCount(); i++) {
            System.out.println("Input " + i + ": Shape=" + Arrays.toString(interpreter.getInputTensor(i).shape()) + ", Type=" + interpreter.getInputTensor(i).dataType());
        }
        for (int i = 0; i < interpreter.getOutputTensorCount(); i++) {
            System.out.println("Output " + i + ": Shape=" + Arrays.toString(interpreter.getOutputTensor(i).shape()) + ", Type=" + interpreter.getOutputTensor(i).dataType());
        }
    }

    /**
     * Clean up resources
     */
    public void close() {
        interpreter.close();
        faceDetector.close();
        executor.shutdown();
    }
}