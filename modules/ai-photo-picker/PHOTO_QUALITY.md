# PhotoQualityResult — Parameter Reference

Returned by `analyzePhotoQuality(imagePath)` on Android. All metrics are computed from a
1024×1024 downsampled version of the image using OpenCV 4.x and ML Kit Face Detection.

---

## Clarity

### `sharpness` — `0–1`

Laplacian variance of the grayscale image, normalised as `min(1, variance / 500)`.

The Laplacian highlights edges; a sharp photo has high edge contrast (high variance). A blurry
photo smooths edges, collapsing the variance toward zero. ~500 variance ≈ a sharp portrait.

| Range | Interpretation |
|-------|---------------|
| `>= 0.6` | Sharp — scores 2 pts |
| `0.3–0.6` | Acceptable — scores 1 pt |
| `< 0.3` | Blurry — scores 0 pts |

---

### `contrast` — `0–1`

Standard deviation of the L\* channel (CIE L\*a\*b\*), normalised as `stddev / 80`.

High stddev means the image uses a wide range of luminance values (dark shadows and bright
highlights coexist). Low stddev means a flat, washed-out image.

| Value | Interpretation |
|-------|---------------|
| `>= 0.3` | Good contrast — scores 1 pt |
| `< 0.3` | Flat / low contrast |

---

### `noise` — `0–1` *(lower is better)*

Immerkær (1996) Laplacian-sigma estimator:

```
noiseSigma = mean(|Laplacian(gray)|) × √(π/2) / 6
normalized  = min(1, noiseSigma / 10)
```

Unlike a simple blur-residual, this method is statistically robust to image content — edge and
texture responses cancel out when averaged across the whole image, leaving a signal dominated by
sensor or compression noise. A sigma of ~10 grayscale units corresponds to a noticeably noisy photo.

| Value | Interpretation |
|-------|---------------|
| `< 0.2` | Clean |
| `0.2–0.5` | Some noise |
| `> 0.5` | Very noisy — scores -1 pt |

---

## Exposure

### `brightness` — `0–1`

Mean of the L channel from OpenCV's `COLOR_BGR2Lab` (8-bit scale 0–255).

OpenCV maps perceptual L\* [0–100] → [0–255] linearly, so dividing by 255 gives a true 0–1 range
where 0 = black and 1 = white.

| Range | Interpretation |
|-------|---------------|
| `0.3–0.7` | Well-lit — scores 2 pts |
| `0.2–0.8` | Acceptable — scores 1 pt |
| Outside `0.2–0.8` | Too dark or too bright |

---

### `overexposure` — `0–1`

Fraction of pixels where the OpenCV L channel > 245 (≈ perceptual L\* > 96 — blown highlights).

```
overexposure = count(L > 245) / totalPixels
```

| Value | Interpretation |
|-------|---------------|
| `< 0.05` | No blown highlights |
| `> 0.1` | Noticeable clipping — scores -1 pt |

---

### `underexposure` — `0–1`

Fraction of pixels where the OpenCV L channel < 10 (≈ perceptual L\* < 4 — crushed shadows).

```
underexposure = count(L < 10) / totalPixels
```

| Value | Interpretation |
|-------|---------------|
| `< 0.05` | No crushed shadows |
| `> 0.1` | Noticeably dark — scores -1 pt |

---

## Composition

### `backgroundComplexity` — `0–1` *(lower is better)*

Canny edge density in the region outside the face bounding box.

```
1. Run Canny edge detection on grayscale image (thresholds: 50, 150)
2. Zero out the face bounding box region
3. complexity = edgePixels / (backgroundPixels × 0.25)
```

25% edge density in the background = complexity 1.0. A plain wall scores near 0; a busy,
cluttered scene scores near 1.

| Value | Interpretation |
|-------|---------------|
| `< 0.4` | Clean background — scores 1 pt |
| `0.4–0.7` | Moderate clutter |
| `> 0.7` | Busy background |

---

### `faceSizeRatio` — `0–1`

```
faceSizeRatio = (face bounding box area) / (total image area)
```

Captures whether the face is appropriately sized for a dating profile photo — not too small
(distant shot) and not too large (cropped in).

| Range | Interpretation |
|-------|---------------|
| `0.05–0.5` | Good size — scores 1 pt |
| `< 0.05` | Face too small / distant |
| `> 0.5` | Face too large / heavily cropped |

---

### `faceCenteringScore` — `0–1`

Per-axis centering averaged across X and Y independently:

```
xScore = 1 - min(1, |faceCenterX - imgCenterX| / imgCenterX)
yScore = 1 - min(1, |faceCenterY - imgCenterY| / imgCenterY)
faceCenteringScore = (xScore + yScore) / 2
```

This guarantees the score reaches 0 when the face centre hits either edge of the image, and 1
when perfectly centred. Averaging the two axes avoids the asymmetric corner-distance bias.

| Value | Interpretation |
|-------|---------------|
| `>= 0.5` | Reasonably centred — scores 1 pt |
| `< 0.5` | Off-centre |

---

## Face (ML Kit)

### `faceCount` — `int`

Number of faces detected by ML Kit (accurate mode). Exactly 1 is ideal for a profile photo.

| Value | Interpretation |
|-------|---------------|
| `1` | Solo shot — scores 1 pt for face presence |
| `> 1` | Group shot — scores -1 pt penalty |
| `0` | No face detected |

---

### `smileProbability` — `0–1 | null`

ML Kit classification confidence that the primary face is smiling. `null` when no face is detected.

| Value | Interpretation |
|-------|---------------|
| `> 0.5` | Smiling — scores 1 pt |
| `<= 0.5` | Neutral or not smiling |
| `null` | No face detected |

---

### `eyeOpenProbability` — `0–1 | null`

Average of left and right eye open probability from ML Kit. `null` when no face is detected.

---

### `headYaw` — `degrees | null`

Rotation around the vertical axis (left/right turn). 0° = looking straight at the camera.
Provided directly by ML Kit. `null` when no face is detected.

---

### `headPitch` — `degrees | null`

Rotation around the horizontal axis (up/down tilt). 0° = head level.
`null` when no face is detected.

---

### `headRoll` — `degrees | null`

In-plane rotation (tilt left/right). 0° = upright head.
`null` when no face is detected.

---

### `isSelfie` — `boolean`

Heuristic: `true` when all three conditions hold:
- Exactly 1 face detected
- `faceSizeRatio > 0.15` (face occupies more than 15% of the image)
- Portrait orientation (`imageHeight >= imageWidth`)

---

## Aggregate

### `totalScore` — `0–10`

Weighted sum of all positive criteria minus penalties. Clamped to `[0, 10]`.

| Criterion | Points |
|-----------|--------|
| Sharpness `>= 0.6` | +2 |
| Sharpness `0.3–0.6` | +1 |
| Brightness `0.3–0.7` | +2 |
| Brightness `0.2–0.8` | +1 |
| Contrast `>= 0.3` | +1 |
| Exactly 1 face | +1 |
| Face size `0.05–0.5` | +1 |
| Face centering `>= 0.5` | +1 |
| Background complexity `< 0.4` | +1 |
| Smile probability `> 0.5` | +1 |
| **Max positive** | **10** |
| Overexposure `> 0.1` | -1 |
| Underexposure `> 0.1` | -1 |
| Group shot (`faceCount > 1`) | -1 |
| Noise `> 0.5` | -1 |

---

### `isGoodPhoto` — `boolean`

`true` when `totalScore >= 6` (60% of the maximum score).

---

## Individual JS-callable functions

Each metric can also be called independently from JavaScript (Android only):

```ts
analyzePhotoQuality(imagePath)      // full result object
computeSharpness(imagePath)         // → number 0–1
computeBrightness(imagePath)        // → number 0–1
computeContrast(imagePath)          // → number 0–1
computeNoise(imagePath)             // → number 0–1
computeExposure(imagePath)          // → { overexposure: number, underexposure: number }
computeBackgroundComplexity(imagePath) // → number 0–1
analyzeFaceMetrics(imagePath)       // → FaceMetrics object
```
