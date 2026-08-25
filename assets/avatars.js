/* Inline SVG avatars so GitHub Pages hosts everything — no external image files */
(function(){
  const palette = {
    bgDark:["#1f2330","#262c3a","#2a2f3f"],
    bgLight:["#ffe7c2","#c7e3ff","#d5f8e1"],
    fg:["#7c5cff","#22c55e","#f59e0b","#ef4444","#3b82f6","#ec4899","#14b8a6","#8b5cf6"]
  };
  function svg(fill, glyph){
    // Glyphs are simple Unicode emoji rendered directly. We use a colored background
    // and a centered emoji for instant recognisability and zero font dependency.
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
      <defs><radialGradient id="g" cx="50%" cy="35%"><stop offset="0%" stop-color="white" stop-opacity=".25"/><stop offset="100%" stop-color="black" stop-opacity="0"/></radialGradient></defs>
      <rect width="64" height="64" rx="14" fill="${fill}"/>
      <rect width="64" height="64" rx="14" fill="url(#g)"/>
      <text x="32" y="44" font-size="34" text-anchor="middle" font-family="Apple Color Emoji,Segoe UI Emoji,Noto Color Emoji,sans-serif">${glyph}</text>
    </svg>`;
    return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
  }
  const glyphs = ["🦊","🐼","🐸","🦁","🐯","🐵","🐨","🐰","🐧","🦉","🐺","🐢","🐬","🦄","🐙","🐱","🐶","🐮","🐹","🦓"];
  window.AVATARS = glyphs.map((g,i)=>{
    const fill = (i<10 ? palette.bgDark : palette.bgLight)[i%10];
    return svg(fill, g);
  });
})();
