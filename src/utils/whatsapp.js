import { RIFA_WHATSAPP_PHONE, buildRifaWhatsAppMessage } from '../config.js'

/**
 * @param {number} n
 */
export function openWhatsAppForNumber(n) {
  const text = buildRifaWhatsAppMessage(n)
  const url = `https://wa.me/${RIFA_WHATSAPP_PHONE}?text=${encodeURIComponent(text)}`
  window.open(url, '_blank', 'noopener,noreferrer')
}
