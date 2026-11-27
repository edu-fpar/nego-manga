/* Share content without a server: the whole content file is compressed into the link (?c=…). */
(function () {
  'use strict';
  function b64u(bytes) { var bin = ''; for (var i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function unb64u(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; var bin = atob(s); var out = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i); return out; }
  function encode(text) {
    var bytes = new TextEncoder().encode(text);
    if (window.CompressionStream) {
      var cs = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'));
      return new Response(cs).arrayBuffer().then(function (buf) { return 'z' + b64u(new Uint8Array(buf)); });
    }
    return Promise.resolve('j' + b64u(bytes));
  }
  function decode(code) {
    var bytes = unb64u(code.slice(1));
    if (code[0] === 'z') return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
    return Promise.resolve(new TextDecoder().decode(bytes));
  }
  window.NegoShare = { encode: encode, decode: decode };
})();
