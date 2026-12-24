/* Inline SVG avatars so GitHub Pages hosts everything — no external image files */
(function(){
  // Keep the order stable because saved profiles store the avatar index.
  const backgrounds = ["#d0eaff", "#ffdfb6", "#e7ddff", "#c5f3e8", "#ffdae7"];
  function svg(fill, glyph){
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
      <rect width="64" height="64" fill="${fill}"/>
      <text x="32" y="46" font-size="40" text-anchor="middle" font-family="Apple Color Emoji,Segoe UI Emoji,Noto Color Emoji,sans-serif">${glyph}</text>
    </svg>`;
    return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
  }
  const glyphs = ["🦊","🐼","🐸","🦁","🐯","🐵","🐨","🐰","🐧","🦉","🐺","🐢","🐬","🦄","🐙","🐱","🐶","🐮","🐹","🦓"];
  window.AVATARS = glyphs.map((glyph, i) =>
    svg(backgrounds[(i + 2 * Math.floor(i / 5)) % backgrounds.length], glyph)
  );
})();
