package com.schmoozeapps.schmooze;

import android.content.res.AssetFileDescriptor;
import android.content.res.AssetManager;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.ColorMatrix;
import android.graphics.ColorMatrixColorFilter;
import android.graphics.Paint;
import android.graphics.RectF;

import org.tensorflow.lite.Interpreter;

import java.io.FileInputStream;
import java.io.IOException;
import java.nio.MappedByteBuffer;
import java.nio.channels.FileChannel;
import java.util.Arrays;

/**
 * Enhanced 人脸比对 with improved accuracy
 */
public class MobileFaceNet {
    private static final String MODEL_FILE = "MobileFaceNet.tflite";

    public static final int INPUT_IMAGE_SIZE = 112;

    // Dynamic thresholding based on confidence scores
    public static final float HIGH_CONFIDENCE_THRESHOLD = 0.85f;
    public static final float MEDIUM_CONFIDENCE_THRESHOLD = 0.75f;
    public static final float LOW_CONFIDENCE_THRESHOLD = 0.65f;

    private Interpreter interpreter;


    public MobileFaceNet(AssetManager assetManager) throws IOException {
        Interpreter.Options options = new Interpreter.Options();
        options.setNumThreads(4);
        options.setUseNNAPI(true); // Use Android Neural Networks API if available
        interpreter = new Interpreter(loadModelFile(assetManager, MODEL_FILE), options);
    }

    public static MappedByteBuffer loadModelFile(AssetManager assetManager, String modelPath) throws IOException {
        AssetFileDescriptor fileDescriptor = assetManager.openFd(modelPath);
        FileInputStream inputStream = new FileInputStream(fileDescriptor.getFileDescriptor());
        FileChannel fileChannel = inputStream.getChannel();
        long startOffset = fileDescriptor.getStartOffset();
        long declaredLength = fileDescriptor.getDeclaredLength();
        return fileChannel.map(FileChannel.MapMode.READ_ONLY, startOffset, declaredLength);
    }

    /**
     * Enhanced comparison with multiple similarity metrics
     */
    public float compare(Bitmap bitmap1, Bitmap bitmap2) {
        // Preprocess images with enhancement
        Bitmap enhanced1 = enhanceImage(bitmap1);
        Bitmap enhanced2 = enhanceImage(bitmap2);

        Bitmap bitmapScale1 = Bitmap.createScaledBitmap(enhanced1, INPUT_IMAGE_SIZE, INPUT_IMAGE_SIZE, true);
        Bitmap bitmapScale2 = Bitmap.createScaledBitmap(enhanced2, INPUT_IMAGE_SIZE, INPUT_IMAGE_SIZE, true);

        // Get embeddings
        float[][] embeddings = getEmbeddings(bitmapScale1, bitmapScale2);

        // Calculate multiple similarity metrics
        float cosineSimilarity = calculateCosineSimilarity(embeddings[0], embeddings[1]);
        float euclideanDistance = calculateEuclideanDistance(embeddings[0], embeddings[1]);
        float manhattanDistance = calculateManhattanDistance(embeddings[0], embeddings[1]);

        // Weighted combination of metrics
        float combinedScore = calculateCombinedScore(cosineSimilarity, euclideanDistance, manhattanDistance);

        // Determine confidence level
        ConfidenceLevel confidence = determineConfidence(combinedScore, cosineSimilarity);
        return combinedScore;
//        return new ComparisonResult(combinedScore, cosineSimilarity, euclideanDistance, confidence).combinedScore;
    }

    /**
     * Enhanced image preprocessing
     */
    private Bitmap enhanceImage(Bitmap original) {
        // Create a mutable copy
        Bitmap enhanced = original.copy(Bitmap.Config.ARGB_8888, true);
        Canvas canvas = new Canvas(enhanced);
        Paint paint = new Paint();

        // Apply histogram equalization effect through color matrix
        ColorMatrix colorMatrix = new ColorMatrix();
        // Increase contrast slightly
        colorMatrix.setSaturation(1.1f);

        // Brightness and contrast adjustment
        float brightness = 10f; // Slight brightness increase
        float contrast = 1.1f;   // Slight contrast increase

        colorMatrix.set(new float[]{
                contrast, 0, 0, 0, brightness,
                0, contrast, 0, 0, brightness,
                0, 0, contrast, 0, brightness,
                0, 0, 0, 1, 0
        });

        paint.setColorFilter(new ColorMatrixColorFilter(colorMatrix));
        canvas.drawBitmap(original, 0, 0, paint);

        return enhanced;
    }

    private float[][] getEmbeddings(Bitmap bitmap1, Bitmap bitmap2) {
        float[][][][] datasets = getTwoImageDatasets(bitmap1, bitmap2);
        float[][] embeddings = new float[2][192];
        interpreter.run(datasets, embeddings);

        // L2 normalize embeddings
        l2Normalize(embeddings, 1e-10);

        return embeddings;
    }

    /**
     * Calculate cosine similarity (better for face recognition)
     */
    private float calculateCosineSimilarity(float[] embedding1, float[] embedding2) {
        float dotProduct = 0.0f;
        float norm1 = 0.0f;
        float norm2 = 0.0f;

        for (int i = 0; i < embedding1.length; i++) {
            dotProduct += embedding1[i] * embedding2[i];
            norm1 += embedding1[i] * embedding1[i];
            norm2 += embedding2[i] * embedding2[i];
        }

        if (norm1 == 0.0f || norm2 == 0.0f) {
            return 0.0f;
        }

        return dotProduct / (float)(Math.sqrt(norm1) * Math.sqrt(norm2));
    }

    /**
     * Calculate Euclidean distance
     */
    private float calculateEuclideanDistance(float[] embedding1, float[] embedding2) {
        float sum = 0.0f;
        for (int i = 0; i < embedding1.length; i++) {
            float diff = embedding1[i] - embedding2[i];
            sum += diff * diff;
        }
        return (float) Math.sqrt(sum);
    }

    /**
     * Calculate Manhattan distance
     */
    private float calculateManhattanDistance(float[] embedding1, float[] embedding2) {
        float sum = 0.0f;
        for (int i = 0; i < embedding1.length; i++) {
            sum += Math.abs(embedding1[i] - embedding2[i]);
        }
        return sum;
    }

    /**
     * Combine multiple metrics for better accuracy
     */
    private float calculateCombinedScore(float cosineSimilarity, float euclideanDistance, float manhattanDistance) {
        // Weights for different metrics (cosine similarity is most important for face recognition)
        float cosineWeight = 0.6f;
        float euclideanWeight = 0.25f;
        float manhattanWeight = 0.15f;

        // Normalize euclidean and manhattan distances to 0-1 range
        float normalizedEuclidean = Math.max(0, 1.0f - (euclideanDistance / 2.0f));
        float normalizedManhattan = Math.max(0, 1.0f - (manhattanDistance / 10.0f));

        return (cosineSimilarity * cosineWeight) +
                (normalizedEuclidean * euclideanWeight) +
                (normalizedManhattan * manhattanWeight);
    }

    /**
     * Determine confidence level based on scores
     */
    private ConfidenceLevel determineConfidence(float combinedScore, float cosineSimilarity) {
        if (combinedScore >= HIGH_CONFIDENCE_THRESHOLD && cosineSimilarity >= 0.8f) {
            return ConfidenceLevel.HIGH;
        } else if (combinedScore >= MEDIUM_CONFIDENCE_THRESHOLD && cosineSimilarity >= 0.7f) {
            return ConfidenceLevel.MEDIUM;
        } else if (combinedScore >= LOW_CONFIDENCE_THRESHOLD) {
            return ConfidenceLevel.LOW;
        } else {
            return ConfidenceLevel.VERY_LOW;
        }
    }

    /**
     * Enhanced L2 normalization with numerical stability
     */
    public static void l2Normalize(float[][] embeddings, double epsilon) {
        for (int i = 0; i < embeddings.length; i++) {
            double squareSum = 0;
            for (int j = 0; j < embeddings[i].length; j++) {
                squareSum += embeddings[i][j] * embeddings[i][j];
            }
            double norm = Math.sqrt(Math.max(squareSum, epsilon));
            for (int j = 0; j < embeddings[i].length; j++) {
                embeddings[i][j] = (float)(embeddings[i][j] / norm);
            }
        }
    }

    /**
     * Original evaluate method for backward compatibility
     */
    private float evaluate(float[][] embeddings) {
        float[] embeddings1 = embeddings[0];
        float[] embeddings2 = embeddings[1];
        float dist = 0;
        for (int i = 0; i < 192; i++) {
            dist += Math.pow(embeddings1[i] - embeddings2[i], 2);
        }
        float same = 0;
        for (int i = 0; i < 400; i++) {
            float threshold = 0.01f * (i + 1);
            if (dist < threshold) {
                same += 1.0 / 400;
            }
        }
        return same;
    }

    private float[][][][] getTwoImageDatasets(Bitmap bitmap1, Bitmap bitmap2) {
        Bitmap[] bitmaps = {bitmap1, bitmap2};

        int[] ddims = {bitmaps.length, INPUT_IMAGE_SIZE, INPUT_IMAGE_SIZE, 3};
        float[][][][] datasets = new float[ddims[0]][ddims[1]][ddims[2]][ddims[3]];

        for (int i = 0; i < ddims[0]; i++) {
            Bitmap bitmap = bitmaps[i];
            datasets[i] = normalizeImage(bitmap);
        }
        return datasets;
    }

    /**
     * Enhanced image normalization with better preprocessing
     */
    public static float[][][] normalizeImage(Bitmap bitmap) {
        int h = bitmap.getHeight();
        int w = bitmap.getWidth();
        float[][][] floatValues = new float[h][w][3];

        // Updated normalization parameters for better results
        float imageMean = 127.5f;
        float imageStd = 127.5f; // Changed from 128 to 127.5 for symmetrical range [-1, 1]

        int[] pixels = new int[h * w];
        bitmap.getPixels(pixels, 0, bitmap.getWidth(), 0, 0, w, h);

        for (int i = 0; i < h; i++) {
            for (int j = 0; j < w; j++) {
                final int val = pixels[i * w + j];
                float r = (((val >> 16) & 0xFF) - imageMean) / imageStd;
                float g = (((val >> 8) & 0xFF) - imageMean) / imageStd;
                float b = ((val & 0xFF) - imageMean) / imageStd;
                floatValues[i][j] = new float[]{r, g, b};
            }
        }
        return floatValues;
    }

    // Result classes
    public static class ComparisonResult {
        public final float combinedScore;
        public final float cosineSimilarity;
        public final float euclideanDistance;
        public final ConfidenceLevel confidence;

        public ComparisonResult(float combinedScore, float cosineSimilarity,
                                float euclideanDistance, ConfidenceLevel confidence) {
            this.combinedScore = combinedScore;
            this.cosineSimilarity = cosineSimilarity;
            this.euclideanDistance = euclideanDistance;
            this.confidence = confidence;
        }

        public boolean isSamePerson() {
            return combinedScore >= LOW_CONFIDENCE_THRESHOLD;
        }

        public boolean isHighConfidenceMatch() {
            return confidence == ConfidenceLevel.HIGH;
        }

        @Override
        public String toString() {
            return String.format("Score: %.3f, Cosine: %.3f, Euclidean: %.3f, Confidence: %s",
                    combinedScore, cosineSimilarity, euclideanDistance, confidence);
        }
    }

    public enum ConfidenceLevel {
        HIGH("High Confidence"),
        MEDIUM("Medium Confidence"),
        LOW("Low Confidence"),
        VERY_LOW("Very Low Confidence");

        private final String description;

        ConfidenceLevel(String description) {
            this.description = description;
        }

        @Override
        public String toString() {
            return description;
        }
    }

    // Cleanup method
    public void close() {
        if (interpreter != null) {
            interpreter.close();
        }
    }
}