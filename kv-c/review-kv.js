// The supplied C artwork includes the award credit covered by the existing review link.
(async () => {
  const image = document.getElementById('kv-review-image');
  const fallback = '../assets/lp/fv_main.png';
  const review = new URLSearchParams(location.hash.slice(1)).get('review');
  if (!review) {
    image.src = fallback;
    image.hidden = false;
    return;
  }

  let imageURL;
  try {
    if (!/^[A-Za-z0-9_-]{43}$/.test(review)) throw new Error('Invalid review link');
    const base64Key = review.replace(/-/g, '+').replace(/_/g, '/') + '=';
    const keyBytes = Uint8Array.from(atob(base64Key), char => char.charCodeAt(0));
    const key = await crypto.subtle.importKey('raw', keyBytes, 'AES-GCM', false, ['decrypt']);
    const response = await fetch('hc_fv_main_C.png.enc');
    if (!response.ok) throw new Error('Artwork unavailable');
    const packet = new Uint8Array(await response.arrayBuffer());
    const png = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: packet.subarray(0, 12) }, key, packet.subarray(12)
    );
    imageURL = URL.createObjectURL(new Blob([png], { type: 'image/png' }));
    image.src = imageURL;
    await image.decode();
    image.alt = 'NICCO 水分チャージマスク、10枚入り。ベストコスメ受賞。';
  } catch {
    if (imageURL) URL.revokeObjectURL(imageURL);
    image.src = fallback;
    document.getElementById('kv-review-status').hidden = false;
  }
  image.hidden = false;
})();
