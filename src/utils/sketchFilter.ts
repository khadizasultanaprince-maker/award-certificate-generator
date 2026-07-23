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

        // Step 3: Multi-scale Sobel Edge Detection for crisp pencil contours
        const contourMap = extractSobelContours(grayData, width, height);

        // Step 3.5: Adaptive threshold algorithm to specifically preserve fine facial details in portrait photos
        const adaptiveDetailMap = computeAdaptiveThresholdMap(grayData, width, height, 21, 0.075);

        // Intensity option (1 to 10 scale, default 5)
        const intensityVal = Math.max(1, Math.min(10, options.intensity ?? 5));
        const intensityFactor = intensityVal / 5; // 0.2 to 2.0

        // Step 4: Difference-of-Gaussians (DoG) Color Dodge line extraction
        const inverted = new Float32Array(width * height);
        for (let i = 0; i < grayData.length; i++) {
          inverted[i] = 255 - grayData[i];
        }

        const blurRadiusInt = style === 'charcoal' ? 4 : style === 'ink' ? 1 : 2;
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

        // Step 5: Charcoal Graphite Hatching & Paper Texture
        const grainTexture = createCharcoalGrain(width, height);

        // Step 6: Render Final Charcoal Pencil Portrait
        const outputImgData = ctx.createImageData(width, height);
        const out = outputImgData.data;

        const cx = width / 2;
        const cy = height * 0.45;
        const maxRadius = Math.min(width, height) * 0.54;

        for (let y = 0; y < height; y++) {
          for (let x = 0; x < width; x++) {
            const i = y * width + x;
            const origGray = grayData[i];
            const contour = isNaN(contourMap[i]) ? 0 : contourMap[i];
            const adaptiveDetail = isNaN(adaptiveDetailMap[i]) ? 0 : adaptiveDetailMap[i];
            const dodge = isNaN(dodgeLines[i]) ? 255 : dodgeLines[i];
            const grain = grainTexture[i];

            // Combine multi-scale Sobel contours with local adaptive threshold facial details
            const combinedDetail = Math.min(255, contour + adaptiveDetail * 0.85);

            // Contour pencil line weight adjusted by intensity
            const contourStrength = 0.85 * intensityFactor;
            const pencilLine = Math.min(dodge, 255 - combinedDetail * contourStrength);

            // High-Key Graphite Tonal Shading for skin, hair, clothes & shadows
            let shading = 255;
            if (origGray < 225) {
              const shadowNorm = (225 - origGray) / 225;
              const maxShadeDepth = Math.min(235, 190 * intensityFactor);
              shading = 255 - Math.pow(shadowNorm, 1.15) * maxShadeDepth;
            }

            // Multiply sharp pencil line art with clean graphite shading & subtle paper grain
            let finalVal = (pencilLine * shading * (0.88 + 0.24 * grain)) / 255;

            // Highlight Boost & Background Cleanup:
            // Compute distance from portrait center mask to seamlessly erase background clutter
            const dx = (x - cx) / (width * 0.42);
            const dy = (y - cy) / (height * 0.48);
            const normDist = Math.sqrt(dx * dx + dy * dy);

            // Automatic photo background removal:
            // If background is light or far from central portrait mask without sharp lines or facial details, fade to pure paper white
            if (origGray > 200 && contour < 25 && adaptiveDetail < 25) {
              finalVal = 255;
            } else if (normDist > 0.85 && contour < 35 && adaptiveDetail < 25) {
              const bgFade = Math.min(1, (normDist - 0.85) / 0.25);
              finalVal = finalVal * (1 - bgFade) + 255 * bgFade;
            } else if (finalVal > 220) {
              finalVal = 255;
            } else {
              const contrastGamma = 0.9 + 0.05 * intensityVal;
              finalVal = Math.pow(Math.max(0, finalVal) / 255, contrastGamma) * 255;
            }

            if (style === 'charcoal') {
              finalVal = Math.pow(Math.max(0, finalVal) / 255, 1.25) * 255;
            } else if (style === 'ink') {
              finalVal = finalVal < (140 + intensityVal * 3) ? 10 : 255;
            }

            // Subtle paper edge softening ONLY at the extreme canvas border margins
            const edgeDistX = Math.min(x, width - 1 - x) / (width * 0.06);
            const edgeDistY = Math.min(y, height - 1 - y) / (height * 0.06);
            const edgeFactor = Math.min(1, Math.min(edgeDistX, edgeDistY));
            if (edgeFactor < 1) {
              finalVal = finalVal * edgeFactor + 255 * (1 - edgeFactor);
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
 * Sobel Edge Operator for fine dark graphite contour lines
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
      contours[i] = Math.min(255, magnitude * 1.6);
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
 * Samples edge/corner regions to detect photo backdrop key colors,
 * isolates the central subject portrait, and erases background clutter
 * to pure white paper before sketch rendering.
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

  // 1. Sample backdrop colors from top-left, top-right, and upper edge margins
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

  console.log('[removeBackgroundCanvas] Background key sample:', { bgR, bgG, bgB });

  const cx = width / 2;
  const cy = height * 0.44;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const r = rawPixels[idx];
      const g = rawPixels[idx + 1];
      const b = rawPixels[idx + 2];

      // Color distance to background sample
      const distBg = Math.sqrt(
        (r - bgR) * (r - bgR) +
        (g - bgG) * (g - bgG) +
        (b - bgB) * (b - bgB)
      );

      // Distance from central portrait focal oval
      const nx = (x - cx) / (width * 0.42);
      const ny = (y - cy) / (height * 0.48);
      const focalDist = Math.sqrt(nx * nx + ny * ny);

      const gray = 0.299 * r + 0.587 * g + 0.114 * b;

      // Identify background pixel:
      const isSimilarToBg = distBg < 70;
      const isOuterCorner = focalDist > 0.82;
      const isBrightBg = gray > 200 && (focalDist > 0.65 || isSimilarToBg);

      if (isSimilarToBg || (isOuterCorner && isBrightBg) || focalDist > 1.2) {
        cleaned[idx] = 255;
        cleaned[idx + 1] = 255;
        cleaned[idx + 2] = 255;
        cleaned[idx + 3] = 255;
      }
    }
  }

  return cleaned;
}

/**
 * Adaptive Local Thresholding Algorithm using Integral Images for O(1) moving window mean calculation.
 * Preserves subtle high-contrast local features (such as eye contours, pupils, eyelashes, lips, nose lines)
 * in facial portraits even in brightly lit or low-contrast skin regions while preserving charcoal texture intensity.
 */
function computeAdaptiveThresholdMap(
  grayData: Float32Array,
  width: number,
  height: number,
  windowSize: number = 21,
  sensitivity: number = 0.075
): Float32Array {
  const detailMap = new Float32Array(width * height);

  // Compute 2D Integral Image for O(1) box sum queries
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

      // O(1) Integral image box sum evaluation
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
        detailMap[y * width + x] = Math.min(255, diff * 7.0);
      } else {
        detailMap[y * width + x] = 0;
      }
    }
  }

  return detailMap;
}
