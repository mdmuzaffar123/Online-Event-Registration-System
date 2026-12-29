import QRCode from "qrcode";

/**
 * Generates a QR code (as a PNG data URL) that encodes a verification payload.
 * The QR deliberately carries only identifiers + a secret token, never
 * personal participant information.
 */
export async function generateTicketQR({ registrationId, ticketCode, ticketToken }) {
  const payload = JSON.stringify({ rid: registrationId, tkt: ticketCode, tok: ticketToken });
  try {
    return await QRCode.toDataURL(payload, { width: 300, margin: 1 });
  } catch {
    return null;
  }
}
