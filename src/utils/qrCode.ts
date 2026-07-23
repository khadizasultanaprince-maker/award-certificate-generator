import QRCode from 'qrcode';
import { WinnerData } from '../types';

/**
 * Gets the full online verification URL for a certificate.
 */
export function getCertificateVerificationUrl(data: WinnerData): string {
  const certId = data.id || `cert_${encodeURIComponent(data.name.replace(/\s+/g, '_'))}`;
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://aistudio.google.com';
  return `${origin}?verify=${certId}&name=${encodeURIComponent(data.name)}`;
}

/**
 * Generates a high-resolution PNG Data URL for a certificate's verification QR code.
 */
export async function generateCertificateQRDataUrl(
  data: WinnerData,
  size: number = 200
): Promise<string> {
  const url = getCertificateVerificationUrl(data);
  try {
    const qrDataUrl = await QRCode.toDataURL(url, {
      width: size,
      margin: 1,
      color: {
        dark: '#0F172A', // Dark Slate matching certificate typography
        light: '#FFFFFF'  // White background
      },
      errorCorrectionLevel: 'H'
    });
    return qrDataUrl;
  } catch (err) {
    console.error('Failed to generate QR code data URL:', err);
    return '';
  }
}
