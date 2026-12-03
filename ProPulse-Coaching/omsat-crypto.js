// Chiffrement des réponses OMSAT entre le client et le coach (WebCrypto, rien à installer).
// Le coach a une paire de clés ECDH P-256 rangée dans ses données ; la clé publique voyage dans le lien d'invitation.
// Le client fabrique une clé éphémère, en tire une clé AES-GCM commune (ECDH + HKDF-SHA-256) et chiffre ses réponses.
// Seule la clé privée du coach permet de retrouver cette clé AES : le serveur ne voit que du texte illisible.
window.OMSATCrypto = (function () {
  const sub = crypto.subtle;
  const ECDH = { name: 'ECDH', namedCurve: 'P-256' };
  const enc = new TextEncoder(), dec = new TextDecoder();

  const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const deB64u = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));
  const aleatoire = (n) => b64u(crypto.getRandomValues(new Uint8Array(n)));

  async function cleAes(privee, publiqueBrute, id) {
    const pub = await sub.importKey('raw', publiqueBrute, ECDH, false, []);
    const secret = await sub.deriveBits({ name: 'ECDH', public: pub }, privee, 256);
    const base = await sub.importKey('raw', secret, 'HKDF', false, ['deriveKey']);
    return sub.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: enc.encode(id), info: enc.encode('omsat-v1') },
      base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }

  // Côté coach : paire de clés au format JWK (stockable en JSON).
  async function nouvellePaire() {
    const p = await sub.generateKey(ECDH, true, ['deriveBits']);
    return { pub: await sub.exportKey('jwk', p.publicKey), priv: await sub.exportKey('jwk', p.privateKey) };
  }
  async function publiqueLien(paire) {
    const k = await sub.importKey('jwk', paire.pub, ECDH, true, []);
    return b64u(await sub.exportKey('raw', k));
  }

  // Côté client : chiffre un objet pour le coach. L'identifiant de l'invitation est lié au chiffrement.
  async function chiffrer(objet, publiqueCoach, id) {
    const eph = await sub.generateKey(ECDH, true, ['deriveBits']);
    const cle = await cleAes(eph.privateKey, deB64u(publiqueCoach), id);
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = await sub.encrypt({ name: 'AES-GCM', iv, additionalData: enc.encode(id) }, cle, enc.encode(JSON.stringify(objet)));
    return JSON.stringify({ v: 1, epk: b64u(await sub.exportKey('raw', eph.publicKey)), iv: b64u(iv), ct: b64u(ct) });
  }

  // Côté coach : déchiffre ce que le client a envoyé.
  async function dechiffrer(texte, paire, id) {
    const b = JSON.parse(texte);
    if (b.v !== 1) throw new Error('format inconnu');
    const priv = await sub.importKey('jwk', paire.priv, ECDH, false, ['deriveBits']);
    const cle = await cleAes(priv, deB64u(b.epk), id);
    const clair = await sub.decrypt({ name: 'AES-GCM', iv: deB64u(b.iv), additionalData: enc.encode(id) }, cle, deB64u(b.ct));
    return JSON.parse(dec.decode(clair));
  }

  return { nouvellePaire, publiqueLien, chiffrer, dechiffrer, aleatoire };
})();
