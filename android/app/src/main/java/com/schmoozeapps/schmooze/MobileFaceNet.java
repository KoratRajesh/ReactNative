package com.schmoozeapps.schmooze;


import android.content.res.AssetFileDescriptor;
import android.content.res.AssetManager;
import android.graphics.Bitmap;
import org.tensorflow.lite.Interpreter;

import java.io.FileInputStream;
import java.io.IOException;
import java.nio.MappedByteBuffer;
import java.nio.channels.FileChannel;

/**
 * 人脸比对
 */
public class MobileFaceNet {
    private static final String MODEL_FILE = "arcface_mobile_quantized.tflite";

//    public static final int INPUT_IMAGE_SIZE = 112;
    public static final int INPUT_IMAGE_SIZE = 512;
    public static final int EMBEDDING_SIZE = 128;
    public static final float THRESHOLD = 0.8f;

    private final Interpreter interpreter;

    public MobileFaceNet(AssetManager assetManager) throws IOException {
        Interpreter.Options options = new Interpreter.Options();
        options.setNumThreads(4);
        interpreter = new Interpreter(loadModelFile(assetManager, MODEL_FILE), options);
    }

    public float compare(Bitmap bitmap1, Bitmap bitmap2) {
        // 将人脸resize为112X112大小的，因为下面需要feed数据的placeholder的形状是(2, 112, 112, 3)
        Bitmap bitmapScale1 = Bitmap.createScaledBitmap(bitmap1, INPUT_IMAGE_SIZE, INPUT_IMAGE_SIZE, true);
        Bitmap bitmapScale2 = Bitmap.createScaledBitmap(bitmap2, INPUT_IMAGE_SIZE, INPUT_IMAGE_SIZE, true);

        float[][][][] datasets = getTwoImageDatasets(bitmapScale1, bitmapScale2);
        float[][] embeddings = new float[2][EMBEDDING_SIZE]; // Use EMBEDDING_SIZE constant
        interpreter.run(datasets, embeddings);
        l2Normalize(embeddings, 1e-10);
        float result = evaluate(embeddings);
        System.out.println(">>comparisonResult");
        System.out.println(result);
        return result;
    }

    /**
     * 计算两张图片的相似度，使用l2损失
     * @param embeddings
     * @return
     */
    private float evaluate(float[][] embeddings) {
        float[] embeddings1 = embeddings[0];
        float[] embeddings2 = embeddings[1];

        // Cosine similarity (embeddings should already be L2 normalized)
        float dotProduct = 0;
        for (int i = 0; i < EMBEDDING_SIZE; i++) {
            dotProduct += embeddings1[i] * embeddings2[i];
        }

        // Don't add 1.0 and divide by 2 - just return dot product
        // Cosine similarity ranges from -1 to 1, where 1 means identical
        return dotProduct;
    }


    /**
     * 转换两张图片为归一化后的数据
     * @param bitmap1
     * @param bitmap2
     * @return
     */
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
    private static float[][][] normalizeImage(Bitmap bitmap) {
        int h = bitmap.getHeight();
        int w = bitmap.getWidth();
        float[][][] floatValues = new float[h][w][3];

        // ArcFace typically expects pixel values in range [0, 1] or [-1, 1]
        // Try this normalization instead:
        int[] pixels = new int[h * w];
        bitmap.getPixels(pixels, 0, bitmap.getWidth(), 0, 0, w, h);
        for (int i = 0; i < h; i++) {
            for (int j = 0; j < w; j++) {
                final int val = pixels[i * w + j];
                // Option 1: Normalize to [0, 1]
                float r = ((val >> 16) & 0xFF) / 255.0f;
                float g = ((val >> 8) & 0xFF) / 255.0f;
                float b = (val & 0xFF) / 255.0f;

                // Option 2: If model expects [-1, 1], use this instead:
                // float r = (((val >> 16) & 0xFF) / 255.0f) * 2.0f - 1.0f;
                // float g = (((val >> 8) & 0xFF) / 255.0f) * 2.0f - 1.0f;
                // float b = ((val & 0xFF) / 255.0f) * 2.0f - 1.0f;

                float[] arr = {r, g, b};
                floatValues[i][j] = arr;
            }
        }
        return floatValues;
    }
    private static MappedByteBuffer loadModelFile(AssetManager assetManager, String modelPath) throws IOException {
        AssetFileDescriptor fileDescriptor = assetManager.openFd(modelPath);
        FileInputStream inputStream = new FileInputStream(fileDescriptor.getFileDescriptor());
        FileChannel fileChannel = inputStream.getChannel();
        long startOffset = fileDescriptor.getStartOffset();
        long declaredLength = fileDescriptor.getDeclaredLength();
        return fileChannel.map(FileChannel.MapMode.READ_ONLY, startOffset, declaredLength);
    }
    public static void l2Normalize(float[][] embeddings, double epsilon) {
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
}
