import { SketchStyle } from '../types';

/**
 * Converts an image URL or HTMLImageElement into an authentic, artistic hand-drawn charcoal/pencil portrait sketch.
 * Features noise reduction, multi-scale edge extraction, rich charcoal contrast, customizable sketch intensity, and paper texture.
 */
export async function generateSketch(
  imageSrc: string,
  style: SketchStyle = 'pencil',
  options: { contrast?: number; brightness?: number; detail?: number; intensity?: number } = {}
): Promise<string> {
  return new Promise((resolve) => {
    if (!imageSrc) return resolve('');

    const img = new Image();
    let srcToLoad = imageSrc;
    if (imageSrc.startsWith('http://') || imageSrc.startsWith('https://')) {
      if (!imageSrc.includes('/api/proxy-image')) {
        srcToLoad = `/api/proxy-image?url=${encodeURIComponent(imageSrc)}`;
      }
      img.crossOrigin = 'Anonymous';
    }

    img.onerror = () => {
      console.warn("Could not load image via proxy, trying raw imageSrc");
      if (srcToLoad !== imageSrc) {
        // Fallback retry with raw imageSrc
        const rawImg = new Image();
        rawImg.crossOrigin = 'Anonymous';
        rawImg.onload = () => {
          processLoadedImg(rawImg);
        };
        rawImg.onerror = () => resolve(imageSrc);
        rawImg.src = imageSrc;
      } else {
        resolve(imageSrc);
      }
    };

    img.onload = () => {
      processLoadedImg(img);
    };

    const processLoadedImg = (loadedImg: HTMLImageElement) => {
      try {
        const origWidth = loadedImg.naturalWidth || loadedImg.width || 600;
        const origHeight = loadedImg.naturalHeight || loadedImg.height || 750;

        console.log('[generateSketch] Processing loaded image:', {
          complete: loadedImg.complete,
          origWidth,
          origHeight,
          style,
          intensity: options.intensity ?? 5
        });

        if (origWidth === 0 || origHeight === 0) {
          console.error('[generateSketch] Error: Loaded image has 0 width or height.');
          return resolve(imageSrc);
        }

        // Downscale large photos to max 800px for high performance and sharp detail accuracy
        let width = origWidth;
        let height = origHeight;
        const maxDim = 800;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            width = maxDim;
            height = Math.round((origHeight * maxDim) / origWidth);
          } else {
            height = maxDim;
            width = Math.round((origWidth * maxDim) / origHeight);
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          console.error('[generateSketch] Error: Canvas rendering context 2D is null.');
          return resolve(imageSrc);
        }

        ctx.drawImage(loadedImg, 0, 0, width, height);

        if (style === 'original') {
          console.log('[generateSketch] Style is original; returning standard canvas data URL.');
          return resolve(canvas.toDataURL('image/png'));
        }

        const imgData = ctx.getImageData(0, 0, width, height);
        if (!imgData || !imgData.data || imgData.data.length === 0) {
          console.error('[generateSketch] Error: getImageData returned empty or invalid pixel array.');
          return resolve(imageSrc);
        }
        const rawPixels = imgData.data;
        console.log('[generateSketch] Successfully fetched pixel array for filtering:', {
          pixelCount: rawPixels.length / 4,
          canvasWidth: width,
          canvasHeight: height
        });

        // Step 0: Lightweight canvas background removal service logic to isolate the subject
        const cleanedPixels = removeBackgroundCanvas(rawPixels, width, height);

        // Step 1: Edge-preserving smoothing to reduce digital camera noise
        const smoothedPixels = edgePreservingSmooth(cleanedPixels, width, height);

        // Step 2: Grayscale conversion with studio luminance weighting
        const grayData = new Float32Array(width * height);
        for (let i = 0; i < width * height; i++) {
          const idx = i * 4;
          grayData[i] = 0.299 * smoothedPixels[idx] + 0.587 * smoothedPixels[idx + 1] + 0.114 * smoothedPixels[idx + 2];
        }

        // Step 3: Multi-scale Sobel Edge Detection with noise floor for clean graphite contours
        const contourMap = extractSobelContours(grayData, width, height);

        // Step 3.5: Adaptive threshold algorithm tuned with noise floor to capture fine features without dirt specks
        const adaptiveDetailMap = computeAdaptiveThresholdMap(grayData, width, height, 19, 0.06);

        // Intensity option (1 to 10 scale, default 5)
        const intensityVal = Math.max(1, Math.min(10, options.intensity ?? 5));
        const intensityFactor = intensityVal / 5; // 0.2 to 2.0

        // Brightness & Contrast options (-50 to +50 range, default 0)
        const brightnessVal = options.brightness ?? 0;
        const contrastVal = options.contrast ?? 0;
        const contrastFactor = (259 * (contrastVal + 255)) / (255 * (259 - contrastVal));

        // Step 4: Difference-of-Gaussians (DoG) Color Dodge line extraction
        const inverted = new Float32Array(width * height);
        for (let i = 0; i < grayData.length; i++) {
          inverted[i] = 255 - grayData[i];
        }

        const blurRadiusInt = style === 'charcoal' ? 3 : style === 'ink' ? 1 : 2;
        const blurredInverted = gaussianBlur(inverted, width, height, blurRadiusInt);

        const dodgeLines = new Float32Array(width * height);
        for (let i = 0; i < grayData.length; i++) {
          const base = grayData[i];
          const blend = blurredInverted[i];
          if (isNaN(blend) || 255 - blend <= 0) {
            dodgeLines[i] = 255;
          } else {
            const val = (base * 255) / (255 - blend);
            dodgeLines[i] = Math.min(255, val);
          }
        }

        // Step 5: Charcoal Graphite Paper Texture
        const grainTexture = createCharcoalGrain(width, height);

        // Step 6: Render Final Crisp Graphite Pencil Portrait
        const outputImgData = ctx.createImageData(width, height);
        const out = outputImgData.data;

        const cx = width / 2;
        const cy = height * 0.45;

        for (let y = 0; y < height; y++) {
          for (let x = 0; x < width; x++) {
            const i = y * width + x;
            const origGray = grayData[i];
            const contour = isNaN(contourMap[i]) ? 0 : contourMap[i];
            const adaptiveDetail = isNaN(adaptiveDetailMap[i]) ? 0 : adaptiveDetailMap[i];
            const dodge = isNaN(dodgeLines[i]) ? 255 : dodgeLines[i];
            const grain = grainTexture[i];

            // Combine multi-scale Sobel contours with local adaptive detail
            const combinedDetail = Math.min(255, contour * 0.8 + adaptiveDetail * 0.7);

            // Contour pencil line weight
            const contourStrength = 0.75 * intensityFactor;
            const pencilLine = Math.min(dodge, 255 - combinedDetail * contourStrength);

            // Soft graphite shading curve: preserves bright clean skin tones while rendering deep shadows
            let shading = 255;
            if (origGray < 210) {
              const shadowNorm = (210 - origGray) / 210;
              const shadeDepth = Math.min(180, 140 * intensityFactor);
              shading = 255 - Math.pow(shadowNorm, 1.35) * shadeDepth;
            }

            // Multiply pencil line art with soft shading and fine paper texture
            let finalVal = (pencilLine * shading * (0.94 + 0.12 * grain)) / 255;

            // Highlight Boost & Clean Background (No artificial oval mask):
            if (origGray > 190 && contour < 22 && adaptiveDetail < 16) {
              finalVal = 255;
            } else if (finalVal > 220) {
              finalVal = 255;
            }

            if (style === 'charcoal') {
              finalVal = Math.pow(Math.max(0, finalVal) / 255, 1.25) * 255;
            } else if (style === 'lineart') {
              const lineOnly = 255 - combinedDetail * (0.9 * intensityFactor);
              finalVal = Math.min(dodge * 0.8 + lineOnly * 0.2, lineOnly);
              if (origGray > 180 && contour < 18) finalVal = 255;
            } else if (style === 'crosshatch') {
              const hatch1 = (x + y) % 7 < 2 ? 0.72 : 1.0;
              const hatch2 = (x - y + 10000) % 7 < 2 ? 0.72 : 1.0;
              let hatchFactor = 1.0;
              if (origGray < 170) hatchFactor *= hatch1;
              if (origGray < 110) hatchFactor *= hatch2;
              finalVal = finalVal * hatchFactor;
            } else if (style === 'ink') {
              finalVal = finalVal < (135 + intensityVal * 3) ? 15 : 255;
            }

            // Canvas border margin feather to blend into paper
            const edgeDistX = Math.min(x, width - 1 - x) / (width * 0.05);
            const edgeDistY = Math.min(y, height - 1 - y) / (height * 0.05);
            const edgeFactor = Math.min(1, Math.min(edgeDistX, edgeDistY));
            if (edgeFactor < 1) {
              finalVal = finalVal * edgeFactor + 255 * (1 - edgeFactor);
            }

            // Apply fine-tuning user brightness slider
            if (brightnessVal !== 0) {
              finalVal = finalVal + brightnessVal;
            }

            // Apply fine-tuning user contrast slider
            if (contrastVal !== 0) {
              finalVal = contrastFactor * (finalVal - 128) + 128;
            }

            finalVal = Math.max(0, Math.min(255, isNaN(finalVal) ? 255 : finalVal));

            let r = finalVal;
            let g = finalVal;
            let b = finalVal;

            if (style === 'sepia') {
              r = Math.min(255, finalVal * 0.96);
              g = Math.min(255, finalVal * 0.88);
              b = Math.min(255, finalVal * 0.76);
            }

            const idx = i * 4;
            out[idx] = r;
            out[idx + 1] = g;
            out[idx + 2] = b;
            out[idx + 3] = 255;
          }
        }

        ctx.putImageData(outputImgData, 0, 0);
        resolve(canvas.toDataURL('image/png'));
      } catch (e) {
        console.error("Sketch generation catch error:", e);
        resolve(imageSrc);
      }
    };

    img.src = srcToLoad;
  });
}

/**
 * Creates charcoal paper grain and stroke texture
 */
function createCharcoalGrain(width: number, height: number): Float32Array {
  const grain = new Float32Array(width * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      const stroke1 = Math.sin((x + y) * 0.4);
      const stroke2 = Math.cos((x - y) * 0.3);
      const noise = (Math.random() - 0.5) * 0.15;
      grain[idx] = Math.max(0, Math.min(1, 0.5 + (stroke1 + stroke2) * 0.15 + noise));
    }
  }
  return grain;
}

/**
 * Edge-preserving spatial filter to smooth skin noise while preserving sharp eyes and facial features.
 */
function edgePreservingSmooth(data: Uint8ClampedArray, width: number, height: number): Uint8ClampedArray {
  const result = new Uint8ClampedArray(data.length);
  const r = 1; // 3x3 neighborhood

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const centerIdx = (y * width + x) * 4;
      const cR = data[centerIdx];
      const cG = data[centerIdx + 1];
      const cB = data[centerIdx + 2];

      let sumR = 0, sumG = 0, sumB = 0, totalWeight = 0;

      for (let dy = -r; dy <= r; dy++) {
        const ny = y + dy;
        if (ny < 0 || ny >= height) continue;

        for (let dx = -r; dx <= r; dx++) {
          const nx = x + dx;
          if (nx < 0 || nx >= width) continue;

          const nIdx = (ny * width + nx) * 4;
          const nR = data[nIdx];
          const nG = data[nIdx + 1];
          const nB = data[nIdx + 2];

          // Color similarity weight (preserves sharp contrast edges)
          const colorDiff = Math.abs(cR - nR) + Math.abs(cG - nG) + Math.abs(cB - nB);
          const weight = Math.exp(-colorDiff / 35);

          sumR += nR * weight;
          sumG += nG * weight;
          sumB += nB * weight;
          totalWeight += weight;
        }
      }

      if (totalWeight > 0) {
        result[centerIdx] = sumR / totalWeight;
        result[centerIdx + 1] = sumG / totalWeight;
        result[centerIdx + 2] = sumB / totalWeight;
      } else {
        result[centerIdx] = cR;
        result[centerIdx + 1] = cG;
        result[centerIdx + 2] = cB;
      }
      result[centerIdx + 3] = 255;
    }
  }

  return result;
}

/**
 * Sobel Edge Operator for fine dark graphite contour lines with noise floor filter
 */
function extractSobelContours(grayData: Float32Array, width: number, height: number): Float32Array {
  const contours = new Float32Array(width * height);

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = y * width + x;

      // 3x3 pixel values
      const p0 = grayData[(y - 1) * width + (x - 1)];
      const p1 = grayData[(y - 1) * width + x];
      const p2 = grayData[(y - 1) * width + (x + 1)];
      const p3 = grayData[y * width + (x - 1)];
      const p5 = grayData[y * width + (x + 1)];
      const p6 = grayData[(y + 1) * width + (x - 1)];
      const p7 = grayData[(y + 1) * width + x];
      const p8 = grayData[(y + 1) * width + (x + 1)];

      const gx = (-1 * p0) + (1 * p2) + (-2 * p3) + (2 * p5) + (-1 * p6) + (1 * p8);
      const gy = (-1 * p0) + (-2 * p1) + (-1 * p2) + (1 * p6) + (2 * p7) + (1 * p8);

      const magnitude = Math.sqrt(gx * gx + gy * gy);

      // Apply noise floor to avoid camera noise on smooth skin and background
      if (magnitude < 14) {
        contours[i] = 0;
      } else {
        contours[i] = Math.min(255, (magnitude - 14) * 1.2);
      }
    }
  }

  return contours;
}

/**
 * Gaussian blur with integer radius bounds for smooth line extraction
 */
function gaussianBlur(data: Float32Array, width: number, height: number, radius: number): Float32Array {
  const output = new Float32Array(width * height);
  const temp = new Float32Array(width * height);
  const r = Math.max(1, Math.round(radius));

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let sum = 0;
      let weightSum = 0;
      for (let dx = -r; dx <= r; dx++) {
        const nx = Math.min(width - 1, Math.max(0, x + dx));
        const weight = Math.exp(-(dx * dx) / (2 * r * r));
        const val = data[y * width + nx];
        if (!isNaN(val)) {
          sum += val * weight;
          weightSum += weight;
        }
      }
      temp[y * width + x] = weightSum > 0 ? sum / weightSum : (data[y * width + x] || 0);
    }
  }

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let sum = 0;
      let weightSum = 0;
      for (let dy = -r; dy <= r; dy++) {
        const ny = Math.min(height - 1, Math.max(0, y + dy));
        const weight = Math.exp(-(dy * dy) / (2 * r * r));
        const val = temp[ny * width + x];
        if (!isNaN(val)) {
          sum += val * weight;
          weightSum += weight;
        }
      }
      output[y * width + x] = weightSum > 0 ? sum / weightSum : (temp[y * width + x] || 0);
    }
  }

  return output;
}

/**
 * Lightweight canvas-based background removal service logic.
 * Smoothly blends photo backdrop and outer canvas regions to white without hard step edges,
 * preventing artificial oval boundary rings during sketch edge extraction.
 */
export function removeBackgroundCanvas(
  rawPixels: Uint8ClampedArray,
  width: number,
  height: number
): Uint8ClampedArray {
  console.log('[removeBackgroundCanvas] Executing background removal & subject isolation service...');

  const cleaned = new Uint8ClampedArray(rawPixels.length);
  cleaned.set(rawPixels);

  if (width < 10 || height < 10) return cleaned;

  // Sample backdrop colors from top-left, top-right, and upper edge margins
  const sampleBoxW = Math.max(4, Math.floor(width * 0.12));
  const sampleBoxH = Math.max(4, Math.floor(height * 0.12));

  let sumR = 0, sumG = 0, sumB = 0, count = 0;

  // Top-left corner
  for (let y = 0; y < sampleBoxH; y++) {
    for (let x = 0; x < sampleBoxW; x++) {
      const idx = (y * width + x) * 4;
      sumR += rawPixels[idx];
      sumG += rawPixels[idx + 1];
      sumB += rawPixels[idx + 2];
      count++;
    }
  }

  // Top-right corner
  for (let y = 0; y < sampleBoxH; y++) {
    for (let x = width - sampleBoxW; x < width; x++) {
      const idx = (y * width + x) * 4;
      sumR += rawPixels[idx];
      sumG += rawPixels[idx + 1];
      sumB += rawPixels[idx + 2];
      count++;
    }
  }

  const bgR = count > 0 ? sumR / count : 220;
  const bgG = count > 0 ? sumG / count : 220;
  const bgB = count > 0 ? sumB / count : 220;

  const cx = width / 2;
  const cy = height * 0.44;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const r = rawPixels[idx];
      const g = rawPixels[idx + 1];
      const b = rawPixels[idx + 2];

      const distBg = Math.sqrt(
        (r - bgR) * (r - bgR) +
        (g - bgG) * (g - bgG) +
        (b - bgB) * (b - bgB)
      );

      // Clean backdrop pixels that match corner background key
      let fadeAlpha = 0;
      if (distBg < 60) {
        fadeAlpha = Math.min(1, (60 - distBg) / 40);
      }

      if (fadeAlpha > 0) {
        cleaned[idx] = Math.round(r * (1 - fadeAlpha) + 255 * fadeAlpha);
        cleaned[idx + 1] = Math.round(g * (1 - fadeAlpha) + 255 * fadeAlpha);
        cleaned[idx + 2] = Math.round(b * (1 - fadeAlpha) + 255 * fadeAlpha);
      }
    }
  }

  return cleaned;
}

/**
 * Adaptive Local Thresholding Algorithm using Integral Images for O(1) moving window mean calculation.
 * Filters out low-amplitude skin texture & noise specks while capturing clean facial features (eyes, nostrils, lips).
 */
function computeAdaptiveThresholdMap(
  grayData: Float32Array,
  width: number,
  height: number,
  windowSize: number = 19,
  sensitivity: number = 0.06
): Float32Array {
  const detailMap = new Float32Array(width * height);

  const wPlus1 = width + 1;
  const integral = new Float64Array((width + 1) * (height + 1));

  for (let y = 0; y < height; y++) {
    let rowSum = 0;
    for (let x = 0; x < width; x++) {
      rowSum += grayData[y * width + x];
      integral[(y + 1) * wPlus1 + (x + 1)] = integral[y * wPlus1 + (x + 1)] + rowSum;
    }
  }

  const halfW = Math.floor(windowSize / 2);

  for (let y = 0; y < height; y++) {
    const y1 = Math.max(0, y - halfW);
    const y2 = Math.min(height - 1, y + halfW);

    for (let x = 0; x < width; x++) {
      const x1 = Math.max(0, x - halfW);
      const x2 = Math.min(width - 1, x + halfW);

      const count = (x2 - x1 + 1) * (y2 - y1 + 1);

      const sum =
        integral[(y2 + 1) * wPlus1 + (x2 + 1)] -
        integral[y1 * wPlus1 + (x2 + 1)] -
        integral[(y2 + 1) * wPlus1 + x1] +
        integral[y1 * wPlus1 + x1];

      const localMean = sum / count;
      const pixelVal = grayData[y * width + x];

      const threshold = localMean * (1 - sensitivity);

      if (pixelVal < threshold) {
        const diff = threshold - pixelVal;
        // Require noise floor diff > 12 to avoid dirt specks on skin/background
        if (diff > 12) {
          detailMap[y * width + x] = Math.min(255, (diff - 12) * 4.5);
        } else {
          detailMap[y * width + x] = 0;
        }
      } else {
        detailMap[y * width + x] = 0;
      }
    }
  }

  return detailMap;
}
