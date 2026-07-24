import { WinnerData } from '../types';
import { generateCertificateQRDataUrl } from './qrCode';
import { BORNOMALA_LOGO_DATA_URL } from '../assets/bornomalaLogo';

/**
 * Renders the full honor certificate card directly onto a high-resolution HTML5 Canvas
 * and returns a PNG Blob.
 */
export async function getCertificatePNGBlob(data: WinnerData, sketchImgUrl?: string): Promise<Blob> {
  return new Promise<Blob>(async (resolve, reject) => {
    try {
      const canvas = document.createElement('canvas');
      const width = 1200;
      const height = 1500;
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas context unavailable'));
        return;
      }

      const tmpl = data.templateStyle || 'classical';
      const tex = data.paperTexture || (tmpl === 'classical' ? 'parchment' : tmpl === 'modern' ? 'smooth' : 'offwhite');

      let bgColor = '#FCFAF7';
      if (tex === 'parchment') bgColor = '#F9F3EB';
      else if (tex === 'offwhite') bgColor = '#FAF8F5';
      else if (tex === 'grain') bgColor = '#F5F5F0';
      else if (tex === 'smooth') bgColor = '#FFFFFF';

      // Background & Border Theme Setup
      if (tmpl === 'modern') {
        // Modern Geometric Background & Borders
        ctx.fillStyle = tex === 'smooth' ? '#F8FAFC' : bgColor;
        ctx.fillRect(0, 0, width, height);

        // Outer Dark Indigo Border
        ctx.strokeStyle = '#1E1B4B';
        ctx.lineWidth = 12;
        ctx.strokeRect(20, 20, width - 40, height - 40);

        // Inner Indigo Geometric Frame
        ctx.strokeStyle = '#4338CA';
        ctx.lineWidth = 3;
        ctx.strokeRect(36, 36, width - 72, height - 72);

        // Geometric Accent Lines
        ctx.strokeStyle = '#818CF8';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(42, 42, width - 84, height - 84);
      } else if (tmpl === 'minimalist') {
        // Minimalist Fine Art Background & Borders
        ctx.fillStyle = bgColor;
        ctx.fillRect(0, 0, width, height);

        // Single Fine Hairline Slate Frame
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 3;
        ctx.strokeRect(24, 24, width - 48, height - 48);

        ctx.strokeStyle = '#E2E8F0';
        ctx.lineWidth = 1;
        ctx.strokeRect(36, 36, width - 72, height - 72);
      } else {
        // Classical Royal (Default) Background & Borders
        ctx.fillStyle = bgColor;
        ctx.fillRect(0, 0, width, height);

        // Outer Border
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 8;
        ctx.strokeRect(20, 20, width - 40, height - 40);

        // Inner Double Line
        ctx.lineWidth = 2;
        ctx.strokeRect(32, 32, width - 64, height - 64);
        ctx.strokeStyle = '#94A3B8';
        ctx.strokeRect(38, 38, width - 76, height - 76);
      }

      // Paper Texture Overlay Effect on Canvas
      if (tex === 'parchment' || tex === 'grain' || tex === 'offwhite') {
        ctx.save();
        ctx.fillStyle = tex === 'parchment' ? '#B4916C' : tex === 'grain' ? '#475569' : '#94A3B8';
        ctx.globalAlpha = tex === 'grain' ? 0.08 : 0.05;
        const step = tex === 'grain' ? 8 : 12;
        for (let x = 15; x < width - 15; x += step) {
          for (let y = 15; y < height - 15; y += step) {
            if ((x * 7 + y * 13) % 5 === 0) {
              ctx.fillRect(x, y, 1.5, 1.5);
            }
          }
        }
        ctx.restore();
      }

      // Set font family fallback
      if (document.fonts) {
        try {
          await document.fonts.ready;
        } catch {
          // ignore
        }
      }

      const fontFam =
        data.fontStyle === 'kalpurush'
          ? '"Kalpurush", "Noto Serif Bengali", serif'
          : data.fontStyle === 'modern-sans'
          ? '"Hind Siliguri", "Anek Bangla", sans-serif'
          : '"Tiro Bangla", "Noto Serif Bengali", serif';

      const fontFamSans =
        data.fontStyle === 'modern-sans'
          ? '"Hind Siliguri", "Anek Bangla", sans-serif'
          : '"Anek Bangla", "Hind Siliguri", sans-serif';

      ctx.fillStyle = '#0F172A';
      ctx.textAlign = 'center';

      // 1. Institution Logo (Top Left)
      const logoSource = data.institutionLogoImg || BORNOMALA_LOGO_DATA_URL;
      try {
        const logoImg = await loadImage(logoSource);
        ctx.drawImage(logoImg, 100, 55, 150, 150);
      } catch {
        await drawDefaultLogoEmblem(ctx, 100, 55);
      }

      // 2. Institution Name & Motto (Top Right Column)
      ctx.fillStyle = '#0F172A';
      ctx.textAlign = 'right';
      ctx.font = `bold 54px ${fontFam}`;
      ctx.fillText('বর্ণমালা', width - 90, 105);

      ctx.font = `bold 22px ${fontFamSans}`;
      ctx.fillStyle = '#1E293B';
      const instSub = data.institutionName?.includes('কিন্ডারগার্টেন')
        ? 'কিন্ডারগার্টেন • আড়াল, কাপাসিয়া'
        : 'স্কুল অ্যান্ড কলেজ';
      ctx.fillText(instSub, width - 90, 138);

      ctx.font = `italic 20px ${fontFam}`;
      ctx.fillStyle = '#334155';
      ctx.fillText(data.institutionMotto || 'শিক্ষাই আলো, শিক্ষাই ভবিষ্যৎ', width - 90, 168);

      // Divider Line under Header
      ctx.beginPath();
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 1;
      ctx.moveTo(500, 182);
      ctx.lineTo(width - 90, 182);
      ctx.stroke();

      // 3. Program Title & Ribbon Banner (Right Column)
      ctx.fillStyle = '#0F172A';
      ctx.textAlign = 'center';
      const rightColCenterX = 820;

      ctx.font = `bold 36px ${fontFam}`;
      ctx.fillText(data.eventName || 'স্টার কুইজ প্রোগ্রাম', rightColCenterX, 235);

      ctx.font = `bold 22px ${fontFamSans}`;
      ctx.fillText('★ ★ ★  ২০২৪  ★ ★ ★', rightColCenterX, 265);

      // Rank Swallowtail / Modern Pill / Minimalist Ribbon Box
      const badgeText = data.groupOrSubject ? `${data.groupOrSubject} (${data.position || 'প্রথম স্থান'})` : 'চ্যাম্পিয়ন দল (প্রথম স্থান)';
      if (tmpl === 'modern') {
        ctx.fillStyle = '#4338CA';
        ctx.beginPath();
        if (typeof ctx.roundRect === 'function') {
          ctx.roundRect(rightColCenterX - 210, 290, 420, 48, 12);
        } else {
          ctx.rect(rightColCenterX - 210, 290, 420, 48);
        }
        ctx.fill();
        ctx.strokeStyle = '#818CF8';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = '#FFFFFF';
        ctx.font = `bold 24px ${fontFamSans}`;
        ctx.fillText(badgeText, rightColCenterX, 323);
      } else if (tmpl === 'minimalist') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(rightColCenterX - 210, 290, 420, 46);
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(rightColCenterX - 210, 290, 420, 46);

        ctx.fillStyle = '#0F172A';
        ctx.font = `bold 24px ${fontFamSans}`;
        ctx.fillText(badgeText, rightColCenterX, 322);
      } else {
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(rightColCenterX - 210, 290, 420, 46);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `bold 24px ${fontFamSans}`;
        ctx.fillText(badgeText, rightColCenterX, 322);
      }

      // Congratulation Header
      ctx.fillStyle = '#0F172A';
      ctx.font = `bold 34px ${fontFam}`;
      ctx.fillText('অভিনন্দন!', rightColCenterX, 380);

      // 4. Winner Sketch Photo (Left Column directly under Logo)
      const imgToDraw = sketchImgUrl || data.sketchImage || data.originalImage;
      if (imgToDraw) {
        const photoX = 80;
        const photoY = 240;
        const photoW = 380;
        const photoH = 500;

        await drawSketch(ctx, imgToDraw, photoX, photoY, photoW, photoH);
      }

      // 5. Right Column Details Table
      const tableX = 520;
      let tableY = 440;
      const lineSpacing = 65;

      ctx.textAlign = 'left';
      ctx.font = `bold 28px ${fontFam}`;

      const fields = [
        { label: 'নাম', val: data.name },
        { label: 'শ্রেণি', val: data.className },
        { label: 'রোল', val: data.roll },
        { label: 'দল', val: data.groupOrSubject || 'চ্যাম্পিয়ন দল' },
        { label: 'স্থান', val: data.position },
      ];

      fields.forEach(f => {
        ctx.fillStyle = '#334155';
        ctx.fillText(`${f.label}`, tableX, tableY);
        ctx.fillStyle = '#0F172A';
        ctx.fillText(`:  ${f.val}`, tableX + 150, tableY);

        // Dotted underline
        ctx.beginPath();
        ctx.setLineDash([4, 6]);
        ctx.strokeStyle = '#CBD5E1';
        ctx.moveTo(tableX, tableY + 12);
        ctx.lineTo(width - 90, tableY + 12);
        ctx.stroke();
        ctx.setLineDash([]);

        tableY += lineSpacing;
      });

      // 6. Congratulatory Quotation Scroll Box (Attachment 2 Style Scalloped Frame)
      const scrollY = 815;
      const boxX = 80;
      const boxW = width - 160;
      const boxH = 110;
      const notchR = 14;

      ctx.save();
      if (tmpl === 'modern') {
        ctx.fillStyle = '#EEF2FF';
        ctx.beginPath();
        if (typeof ctx.roundRect === 'function') {
          ctx.roundRect(boxX, scrollY, boxW, boxH, 16);
        } else {
          ctx.rect(boxX, scrollY, boxW, boxH);
        }
        ctx.fill();
        ctx.strokeStyle = '#C7D2FE';
        ctx.lineWidth = 2;
        ctx.stroke();
      } else if (tmpl === 'minimalist') {
        ctx.fillStyle = '#F8FAFC';
        ctx.fillRect(boxX, scrollY, boxW, boxH);
        ctx.strokeStyle = '#E2E8F0';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(boxX, scrollY, boxW, boxH);
      } else {
        // Draw scalloped corner path for classical
        ctx.beginPath();
        ctx.moveTo(boxX + notchR, scrollY);
        ctx.lineTo(boxX + boxW - notchR, scrollY);
        ctx.arc(boxX + boxW, scrollY, notchR, Math.PI, Math.PI / 2, true);
        ctx.lineTo(boxX + boxW, scrollY + boxH - notchR);
        ctx.arc(boxX + boxW, scrollY + boxH, notchR, 3 * Math.PI / 2, Math.PI, true);
        ctx.lineTo(boxX + notchR, scrollY + boxH);
        ctx.arc(boxX, scrollY + boxH, notchR, 0, 3 * Math.PI / 2, true);
        ctx.lineTo(boxX, scrollY + notchR);
        ctx.arc(boxX, scrollY, notchR, Math.PI / 2, 0, true);
        ctx.closePath();

        ctx.fillStyle = '#FAF8F5';
        ctx.fill();
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }

      // Multi-line centered text
      ctx.textAlign = 'center';
      ctx.font = `bold 24px ${fontFam}`;
      ctx.fillStyle = '#0F172A';

      const noteStr = data.congratulationNote || 'তোমার এই অর্জন অব্যাহত থাকুক, এই কামনায় রইলো অনেক শুভেচ্ছা ও ভালোবাসা।';
      if (noteStr.includes(',')) {
        const parts = noteStr.split(',');
        ctx.fillText(`${parts[0].trim()},`, boxX + boxW / 2 - 20, scrollY + 45);
        ctx.fillText(`${parts.slice(1).join(',').trim()}`, boxX + boxW / 2 - 20, scrollY + 80);
      } else {
        ctx.fillText(noteStr, boxX + boxW / 2 - 20, scrollY + 62);
      }

      // Draw Feather Quill & Inkwell illustration on right
      const qx = boxX + boxW - 85;
      const qy = scrollY + 25;

      ctx.beginPath();
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2.5;
      ctx.moveTo(qx + 40, qy + 5);
      ctx.quadraticCurveTo(qx + 25, qy + 30, qx + 10, qy + 52);
      ctx.stroke();

      // Feather Vanes
      ctx.beginPath();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.18)';
      ctx.moveTo(qx + 40, qy + 5);
      ctx.quadraticCurveTo(qx + 20, qy + 12, qx + 5, qy + 38);
      ctx.quadraticCurveTo(qx + 22, qy + 32, qx + 40, qy + 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inkpot base
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(qx - 2, qy + 52, 24, 16);
      ctx.fillRect(qx + 3, qy + 47, 14, 5);
      ctx.restore();

      // 9. Signatures Footer
      const footerY = 1260;

      // President Signature
      ctx.textAlign = 'center';
      if (data.presidentSignatureImg) {
        try {
          const presImg = await loadImage(data.presidentSignatureImg);
          ctx.drawImage(presImg, 170, footerY - 75, 160, 60);
        } catch (err) {
          console.warn("Could not load president signature image:", err);
        }
      }

      ctx.beginPath();
      ctx.moveTo(120, footerY - 10);
      ctx.lineTo(380, footerY - 10);
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.font = `bold 24px ${fontFam}`;
      ctx.fillStyle = '#0F172A';
      ctx.fillText(data.presidentName || 'সভাপতি', 250, footerY + 25);
      ctx.font = `18px ${fontFam}`;
      ctx.fillStyle = '#64748B';
      ctx.fillText(data.institutionName || 'বর্ণমালা স্কুল অ্যান্ড কলেজ', 250, footerY + 55);

      // Principal Signature
      if (data.principalSignatureImg) {
        try {
          const princImg = await loadImage(data.principalSignatureImg);
          ctx.drawImage(princImg, width - 330, footerY - 75, 160, 60);
        } catch (err) {
          console.warn("Could not load principal signature image:", err);
        }
      }

      ctx.beginPath();
      ctx.moveTo(width - 380, footerY - 10);
      ctx.lineTo(width - 120, footerY - 10);
      ctx.stroke();
      ctx.font = `bold 24px ${fontFam}`;
      ctx.fillStyle = '#0F172A';
      ctx.fillText(data.principalName || 'অধ্যক্ষ', width - 250, footerY + 25);
      ctx.font = `18px ${fontFam}`;
      ctx.fillStyle = '#64748B';
      ctx.fillText(data.institutionName || 'বর্ণমালা স্কুল অ্যান্ড কলেজ', width - 250, footerY + 55);

      // Center Footer: Trophy Laurel Emblem & Verification QR Code
      try {
        const qrDataUrl = await generateCertificateQRDataUrl(data, 240);
        if (qrDataUrl) {
          const qrImg = await loadImage(qrDataUrl);
          const qrX = 600 - 50;
          const qrY = footerY - 75;
          
          // QR Border Frame Box
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(qrX - 4, qrY - 4, 108, 108);
          ctx.strokeStyle = '#0F172A';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(qrX - 4, qrY - 4, 108, 108);

          // Draw QR Code Image
          ctx.drawImage(qrImg, qrX, qrY, 100, 100);

          // Label under QR Code
          ctx.textAlign = 'center';
          ctx.font = `bold 14px ${fontFamSans}`;
          ctx.fillStyle = '#0F172A';
          ctx.fillText('QR সত্যতা যাচাই', 600, footerY + 45);
        }
      } catch (qrErr) {
        console.warn("Failed to draw QR code on canvas:", qrErr);
      }

      // Convert to Blob
      canvas.toBlob((blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('Canvas toBlob generated null'));
        }
      }, 'image/png');
    } catch (err) {
      reject(err);
    }
  });
}

export async function downloadCertificatePNG(data: WinnerData, sketchImgUrl?: string) {
  try {
    const blob = await getCertificatePNGBlob(data, sketchImgUrl);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Certificate_${data.name.replace(/\s+/g, '_')}_${data.position}.png`;
    a.click();
    URL.revokeObjectURL(url);
  } catch (err) {
    console.error("Failed to download certificate PNG:", err);
  }
}

async function drawDefaultLogoEmblem(ctx: CanvasRenderingContext2D, x: number, y: number) {
  try {
    const logoImg = await loadImage(BORNOMALA_LOGO_DATA_URL);
    ctx.drawImage(logoImg, x, y, 150, 150);
  } catch (err) {
    console.warn("Failed to draw Bornomala logo SVG on canvas:", err);
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    let finalSrc = src;
    if ((src.startsWith('http://') || src.startsWith('https://')) && !src.includes('/api/proxy-image')) {
      finalSrc = `/api/proxy-image?url=${encodeURIComponent(src)}`;
    }
    const img = new Image();
    img.crossOrigin = 'Anonymous';
    img.onload = () => resolve(img);
    img.onerror = (e) => reject(e);
    img.src = finalSrc;
  });
}

/**
 * Safely draws a sketch or original image onto the destination canvas context.
 * Performs validation and comprehensive logging to verify image load status and prevent black or blank images.
 */
export async function drawSketch(
  ctx: CanvasRenderingContext2D,
  imgSource: string,
  x: number,
  y: number,
  w: number,
  h: number
): Promise<boolean> {
  console.log('[drawSketch] Initiating sketch/image draw operation...', {
    sourcePreview: imgSource ? `${imgSource.substring(0, 60)}...` : 'EMPTY',
    targetX: x,
    targetY: y,
    targetWidth: w,
    targetHeight: h
  });

  if (!imgSource) {
    console.warn('[drawSketch] Aborting: imgSource is empty or undefined.');
    return false;
  }

  if (!ctx) {
    console.error('[drawSketch] Aborting: CanvasRenderingContext2D is invalid or null.');
    return false;
  }

  // Ensure image source uses proxy if it is a remote HTTP URL to avoid CORS tainting
  let finalSource = imgSource;
  if ((imgSource.startsWith('http://') || imgSource.startsWith('https://')) && !imgSource.includes('/api/proxy-image')) {
    finalSource = `/api/proxy-image?url=${encodeURIComponent(imgSource)}`;
    console.log('[drawSketch] Wrapped remote image URL with proxy endpoint:', finalSource);
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'Anonymous';

    img.onload = () => {
      console.log('[drawSketch] Image successfully loaded and ready for draw:', {
        complete: img.complete,
        naturalWidth: img.naturalWidth,
        naturalHeight: img.naturalHeight,
        aspectRatio: (img.naturalWidth / img.naturalHeight).toFixed(2),
        src: finalSource.substring(0, 60)
      });

      if (!img.complete || img.naturalWidth === 0 || img.naturalHeight === 0) {
        console.error('[drawSketch] Error: Image reported onload but has 0 natural dimensions (corrupted or unrenderable).');
        return resolve(false);
      }

      try {
        ctx.save();
        // Clear target area to clean white paper background before drawing
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(x, y, w, h);

        ctx.drawImage(img, x, y, w, h);

        ctx.restore();
        console.log('[drawSketch] drawImage successfully executed on canvas context.');
        resolve(true);
      } catch (err) {
        console.error('[drawSketch] Exception during ctx.drawImage execution:', err);
        resolve(false);
      }
    };

    img.onerror = (err) => {
      console.warn('[drawSketch] Proxy or main image load failed, attempting direct image fallback...', err);
      // Fallback attempt without proxy if proxy failed
      if (finalSource !== imgSource) {
        const fallbackImg = new Image();
        fallbackImg.crossOrigin = 'Anonymous';
        fallbackImg.onload = () => {
          console.log('[drawSketch] Fallback image loaded successfully:', {
            naturalWidth: fallbackImg.naturalWidth,
            naturalHeight: fallbackImg.naturalHeight
          });
          if (fallbackImg.naturalWidth > 0 && fallbackImg.naturalHeight > 0) {
            try {
              ctx.save();
              ctx.fillStyle = '#FFFFFF';
              ctx.fillRect(x, y, w, h);
              ctx.drawImage(fallbackImg, x, y, w, h);
              ctx.restore();
              console.log('[drawSketch] Fallback draw succeeded.');
              resolve(true);
            } catch (fallbackDrawErr) {
              console.error('[drawSketch] Fallback draw execution exception:', fallbackDrawErr);
              resolve(false);
            }
          } else {
            console.error('[drawSketch] Fallback image has 0 width or height.');
            resolve(false);
          }
        };
        fallbackImg.onerror = (fallbackErr) => {
          console.error('[drawSketch] Fallback image load failed entirely:', fallbackErr);
          resolve(false);
        };
        fallbackImg.src = imgSource;
      } else {
        console.error('[drawSketch] Image load failed entirely:', err);
        resolve(false);
      }
    };

    img.src = finalSource;
  });
}

/**
 * Multi-Pass Edge Detection Filter for Charcoal Pencil Portrait Rendering.
 * Incorporates CLAHE (Contrast Limited Adaptive Histogram Equalization), Canny edge detection,
 * and Gaussian blur-based subtraction method to achieve a cleaner, realistic charcoal pencil appearance
 * while preserving high-contrast facial features and preventing dark/black output issues.
 */
export function applyMultiPassSketchFilter(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
): void {
  try {
    const imageData = ctx.getImageData(x, y, w, h);
    const data = imageData.data;
    const width = imageData.width;
    const height = imageData.height;
    const size = width * height;

    if (size === 0) return;

    // Grayscale luminance array
    const rawGray = new Float32Array(size);
    for (let i = 0; i < size; i++) {
      const r = data[i * 4];
      const g = data[i * 4 + 1];
      const b = data[i * 4 + 2];
      rawGray[i] = 0.299 * r + 0.587 * g + 0.114 * b;
    }

    // Step 0: Apply Contrast Limited Adaptive Histogram Equalization (CLAHE)
    // Enhances local contrast across 8x8 contextual regions before stroke processing,
    // ensuring sharp facial feature definition and preventing pitch-black/washed-out regions.
    const enhancedGray = applyCLAHE(rawGray, width, height, 8, 8, 2.5);

    // Pass 1: Gaussian Blur-Based Subtraction (Pencil Texture & Tonal Shading)
    const dodgeMap = computeGaussianBlurSubtraction(enhancedGray, width, height);

    // Pass 2: Canny Edge Detection (Crisp Facial Contours & Structural Lines)
    const cannyEdgeMap = computeCannyEdgeMap(enhancedGray, width, height, 18, 38);

    // Pass 3: Multi-Pass Synthesis & Charcoal Pencil Tone Mapping
    for (let i = 0; i < size; i++) {
      const origLum = rawGray[i];
      const claheLum = enhancedGray[i];
      const cannyEdge = cannyEdgeMap[i]; // 0 or 255
      const dodgeVal = dodgeMap[i]; // 0 to 255

      // Convert Canny edge map to dark charcoal line intensity
      const cannyStroke = 255 - cannyEdge * 0.92;

      // Combine Canny structural lines with Gaussian dodge subtraction shading
      let finalVal = Math.min(cannyStroke, dodgeVal);

      // High-contrast facial feature protection:
      // Eyes, nostrils, lip boundaries, and eyebrows (darker original luminance with strong edge response)
      // are deepened to crisp, rich charcoal density
      if (origLum < 110 && cannyEdge > 0) {
        finalVal = finalVal * 0.52; // Deepen charcoal density on facial contours
      } else if (origLum < 75) {
        // Prevent pitch-black muddy blobs while retaining deep charcoal tones
        const protectedLum = Math.max(25, origLum * 0.85);
        finalVal = Math.min(finalVal, protectedLum);
      }

      // Ensure background non-edge skin tones remain bright off-white and do not turn black
      if (claheLum > 180 && cannyEdge === 0 && dodgeVal > 220) {
        finalVal = Math.max(finalVal, 240);
      }

      // Map final grayscale pencil value to realistic charcoal tones
      // Charcoal darks: #0F172A (R:15, G:23, B:42)
      // Paper off-white background: #FAF8F5 (R:250, G:248, B:245)
      const factor = Math.max(0, Math.min(255, finalVal)) / 255;
      const r = Math.round(15 + factor * (250 - 15));
      const g = Math.round(23 + factor * (248 - 23));
      const b = Math.round(42 + factor * (245 - 42));

      data[i * 4] = r;
      data[i * 4 + 1] = g;
      data[i * 4 + 2] = b;
      data[i * 4 + 3] = 255; // Fully opaque
    }

    ctx.putImageData(imageData, x, y);
    console.log('[applyMultiPassSketchFilter] Multi-pass edge detection filter with CLAHE & Canny applied successfully.');
  } catch (err) {
    console.warn('[applyMultiPassSketchFilter] Multi-pass filter bypassed due to security context or exception:', err);
  }
}

/**
 * Contrast Limited Adaptive Histogram Equalization (CLAHE) algorithm.
 * Divides the image into contextual tile grids (e.g. 8x8), clips histogram peaks
 * to prevent over-saturation/blackouts, redistributes excess histogram bins, and
 * performs bilinear interpolation across tile centers to dramatically enhance local portrait details.
 */
export function applyCLAHE(
  grayData: Float32Array,
  width: number,
  height: number,
  gridX: number = 8,
  gridY: number = 8,
  clipLimitRatio: number = 2.5
): Float32Array {
  const size = width * height;
  const result = new Float32Array(size);

  const tileW = width / gridX;
  const tileH = height / gridY;

  // Pre-calculate histograms and normalized mapping CDFs for each tile grid
  const cdfs: Float32Array[][] = [];

  for (let ty = 0; ty < gridY; ty++) {
    cdfs[ty] = [];
    const yStart = Math.floor(ty * tileH);
    const yEnd = Math.floor((ty + 1) * tileH);

    for (let tx = 0; tx < gridX; tx++) {
      const xStart = Math.floor(tx * tileW);
      const xEnd = Math.floor((tx + 1) * tileW);

      const hist = new Int32Array(256);
      let totalPixels = 0;

      for (let y = yStart; y < yEnd; y++) {
        for (let x = xStart; x < xEnd; x++) {
          const val = Math.max(0, Math.min(255, Math.round(grayData[y * width + x])));
          hist[val]++;
          totalPixels++;
        }
      }

      const cdf = new Float32Array(256);
      cdfs[ty][tx] = cdf;

      if (totalPixels === 0) continue;

      // Clip limit for histogram equalization
      const clipLimit = Math.max(1, Math.floor((clipLimitRatio * totalPixels) / 256));
      let clippedCount = 0;

      for (let b = 0; b < 256; b++) {
        if (hist[b] > clipLimit) {
          clippedCount += hist[b] - clipLimit;
          hist[b] = clipLimit;
        }
      }

      // Redistribute clipped excess uniformly across bins
      const redist = Math.floor(clippedCount / 256);
      const remainder = clippedCount % 256;

      for (let b = 0; b < 256; b++) {
        hist[b] += redist;
      }
      for (let b = 0; b < remainder; b++) {
        hist[b]++;
      }

      // Calculate cumulative distribution function (CDF)
      let sum = 0;
      for (let b = 0; b < 256; b++) {
        sum += hist[b];
        cdf[b] = (sum / totalPixels) * 255;
      }
    }
  }

  // Bilinear interpolation across surrounding tile centers for seamless local contrast enhancement
  for (let y = 0; y < height; y++) {
    const ty = (y / tileH) - 0.5;
    const ty1 = Math.max(0, Math.min(gridY - 1, Math.floor(ty)));
    const ty2 = Math.max(0, Math.min(gridY - 1, ty1 + 1));
    const yWeight = Math.max(0, Math.min(1, ty - ty1));

    for (let x = 0; x < width; x++) {
      const tx = (x / tileW) - 0.5;
      const tx1 = Math.max(0, Math.min(gridX - 1, Math.floor(tx)));
      const tx2 = Math.max(0, Math.min(gridX - 1, tx1 + 1));
      const xWeight = Math.max(0, Math.min(1, tx - tx1));

      const val = Math.max(0, Math.min(255, Math.round(grayData[y * width + x])));

      const cdf11 = cdfs[ty1][tx1][val];
      const cdf12 = cdfs[ty1][tx2][val];
      const cdf21 = cdfs[ty2][tx1][val];
      const cdf22 = cdfs[ty2][tx2][val];

      const top = cdf11 * (1 - xWeight) + cdf12 * xWeight;
      const bottom = cdf21 * (1 - xWeight) + cdf22 * xWeight;
      const interpolatedVal = top * (1 - yWeight) + bottom * yWeight;

      result[y * width + x] = Math.max(0, Math.min(255, interpolatedVal));
    }
  }

  return result;
}

/**
 * Computes Gaussian blur-based subtraction (Color Dodge division)
 * to generate soft charcoal pencil texture and tonal shading.
 */

function computeGaussianBlurSubtraction(
  grayData: Float32Array,
  width: number,
  height: number
): Float32Array {
  const size = width * height;
  const blurred = new Float32Array(size);
  const dodgeMap = new Float32Array(size);

  // 5x5 Gaussian Kernel (sum = 273)
  const kernel = [
    1, 4, 7, 4, 1,
    4, 16, 26, 16, 4,
    7, 26, 41, 26, 7,
    4, 16, 26, 16, 4,
    1, 4, 7, 4, 1
  ];

  for (let y = 2; y < height - 2; y++) {
    for (let x = 2; x < width - 2; x++) {
      let sum = 0;
      let kIdx = 0;

      for (let ky = -2; ky <= 2; ky++) {
        for (let kx = -2; kx <= 2; kx++) {
          sum += grayData[(y + ky) * width + (x + kx)] * kernel[kIdx++];
        }
      }

      blurred[y * width + x] = sum / 273;
    }
  }

  // Gaussian Blur-based Subtraction / Color Dodge
  for (let i = 0; i < size; i++) {
    const orig = grayData[i];
    const blurVal = blurred[i];

    if (blurVal === 0) {
      dodgeMap[i] = 255;
    } else {
      const val = (orig * 255) / (blurVal + 1);
      dodgeMap[i] = Math.min(255, val);
    }
  }

  return dodgeMap;
}

/**
 * Computes Canny Edge Detection with Sobel Gradients, Non-Maximum Suppression,
 * and Hysteresis Double Thresholding for continuous, sharp facial feature lines.
 */
function computeCannyEdgeMap(
  grayData: Float32Array,
  width: number,
  height: number,
  lowThreshold: number = 18,
  highThreshold: number = 38
): Uint8Array {
  const size = width * height;
  const gradient = new Float32Array(size);
  const direction = new Float32Array(size);
  const nms = new Float32Array(size);
  const edges = new Uint8Array(size);

  // 1. Sobel Gradients
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;

      const gx =
        -grayData[(y - 1) * width + (x - 1)] +
        grayData[(y - 1) * width + (x + 1)] -
        2 * grayData[y * width + (x - 1)] +
        2 * grayData[y * width + (x + 1)] -
        grayData[(y + 1) * width + (x - 1)] +
        grayData[(y + 1) * width + (x + 1)];

      const gy =
        -grayData[(y - 1) * width + (x - 1)] -
        2 * grayData[(y - 1) * width + x] -
        grayData[(y - 1) * width + (x + 1)] +
        grayData[(y + 1) * width + (x - 1)] +
        2 * grayData[(y + 1) * width + x] +
        grayData[(y + 1) * width + (x + 1)];

      gradient[idx] = Math.sqrt(gx * gx + gy * gy);

      let angle = (Math.atan2(gy, gx) * 180) / Math.PI;
      if (angle < 0) angle += 180;
      direction[idx] = angle;
    }
  }

  // 2. Non-Maximum Suppression (NMS)
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;
      const mag = gradient[idx];
      if (mag < lowThreshold) continue;

      const angle = direction[idx];
      let neighbor1 = 0;
      let neighbor2 = 0;

      if ((angle >= 0 && angle < 22.5) || (angle >= 157.5 && angle <= 180)) {
        neighbor1 = gradient[idx - 1];
        neighbor2 = gradient[idx + 1];
      } else if (angle >= 22.5 && angle < 67.5) {
        neighbor1 = gradient[(y - 1) * width + (x + 1)];
        neighbor2 = gradient[(y + 1) * width + (x - 1)];
      } else if (angle >= 67.5 && angle < 112.5) {
        neighbor1 = gradient[(y - 1) * width + x];
        neighbor2 = gradient[(y + 1) * width + x];
      } else {
        neighbor1 = gradient[(y - 1) * width + (x - 1)];
        neighbor2 = gradient[(y + 1) * width + (x + 1)];
      }

      if (mag >= neighbor1 && mag >= neighbor2) {
        nms[idx] = mag;
      } else {
        nms[idx] = 0;
      }
    }
  }

  // 3. Hysteresis Double Thresholding & Edge Linking
  const stack: number[] = [];

  for (let i = 0; i < size; i++) {
    if (nms[i] >= highThreshold) {
      edges[i] = 255;
      stack.push(i);
    } else if (nms[i] >= lowThreshold) {
      edges[i] = 128; // candidate weak edge
    } else {
      edges[i] = 0;
    }
  }

  // Hysteresis Edge Tracking (8-neighbor connectivity)
  while (stack.length > 0) {
    const curr = stack.pop()!;
    const cx = curr % width;
    const cy = Math.floor(curr / width);

    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (dx === 0 && dy === 0) continue;
        const nx = cx + dx;
        const ny = cy + dy;

        if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
          const nIdx = ny * width + nx;
          if (edges[nIdx] === 128) {
            edges[nIdx] = 255;
            stack.push(nIdx);
          }
        }
      }
    }
  }

  // Suppress remaining unlinked weak edges
  for (let i = 0; i < size; i++) {
    if (edges[i] !== 255) {
      edges[i] = 0;
    }
  }

  return edges;
}

