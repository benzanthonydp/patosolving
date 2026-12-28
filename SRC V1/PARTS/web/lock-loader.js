/* PatoCOPAR 4.5 web loader. build.py --web puts this file, plus the app as one encrypted payload, in index.html.
   WHAT IT DOES: reads the payload (salt 16 bytes, IV 12 bytes, then AES-256-GCM ciphertext of the gzipped app), makes the key from a fixed
   string, the salt and THIS PAGE'S ORIGIN, decrypts, un-gzips, checks the SHA-256 of the app, then replaces this document with the app
   (document.open/write/close). The document keeps its own URL and origin, so localStorage, IndexedDB and the service worker are the same ones as before.
   WHAT IT STOPS: a copy of this page saved from the site and hosted somewhere else, opened as a file, or edited in transit cannot decrypt itself
   (another origin means another key; one changed byte fails the GCM tag and the hash). A saved copy of this file is not a readable app.
   THE HONEST LIMIT: the origin is public and this code is readable, so a developer who reads it can derive the same key and decrypt the app.
   This stops casual download-and-reuse. It is not a secret-keeping guarantee, and nothing here protects against a skilled attacker.
   Client data is never in this file. */
(function () {
  "use strict";
  var DOMAIN = "@@DOMAIN@@", HASH = "@@HASH@@";
  var MSG = "This copy of PatoCOPAR cannot start. Please open the official app.";
  function stop() {
    /* only reached when the app could not be decrypted: one short neutral message, never a blank page */
    var b = document.body || document.documentElement;
    b.textContent = "";
    var d = document.createElement("div");
    d.id = "pc-lock-msg";
    d.setAttribute("role", "alert");
    d.textContent = MSG;
    b.appendChild(d);
  }
  function b64(s) {
    var t = atob(s), n = t.length, u = new Uint8Array(n);
    for (var i = 0; i < n; i++) u[i] = t.charCodeAt(i);
    return u;
  }
  function hex(buf) {
    var u = new Uint8Array(buf), s = "";
    for (var i = 0; i < u.length; i++) s += (u[i] < 16 ? "0" : "") + u[i].toString(16);
    return s;
  }
  /* gunzip without DecompressionStream (iOS before 16.4): a small inflate (the same method as zlib's puff.c) */
  function inflate(d) {
    var p = 10, bb = 0, bc = 0, q = 0, i;
    var o = new Uint8Array((d[d.length - 4] | d[d.length - 3] << 8 | d[d.length - 2] << 16) + d[d.length - 1] * 16777216);
    var LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258];
    var LE = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
    var DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
    var DE = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
    function bits(k) {
      var v = bb;
      while (bc < k) { v |= d[p++] << bc; bc += 8; }
      bb = v >>> k; bc -= k;
      return v & ((1 << k) - 1);
    }
    function mk(len, n) {
      var c = new Uint16Array(16), s = new Uint16Array(n), f = new Uint16Array(16), k;
      for (k = 0; k < n; k++) c[len[k]]++;
      for (k = 1; k < 15; k++) f[k + 1] = f[k] + c[k];
      for (k = 0; k < n; k++) if (len[k]) s[f[len[k]]++] = k;
      return { c: c, s: s };
    }
    function dec(h) {
      var code = 0, first = 0, index = 0;
      for (var l = 1; l < 16; l++) {
        code |= bits(1);
        var c = h.c[l];
        if (code - c < first) return h.s[index + (code - first)];
        index += c; first += c; first <<= 1; code <<= 1;
      }
      throw new Error("bad code");
    }
    var fixL, fixD;
    for (;;) {
      var last = bits(1), t = bits(2);
      if (t === 0) {
        bb = 0; bc = 0;
        var n = d[p] | d[p + 1] << 8; p += 4;
        while (n--) o[q++] = d[p++];
      } else if (t < 3) {
        var lit, dis;
        if (t === 1) {
          if (!fixL) {
            var l = new Uint8Array(288);
            for (i = 0; i < 288; i++) l[i] = i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8;
            var e = new Uint8Array(30).fill(5);
            fixL = mk(l, 288); fixD = mk(e, 30);
          }
          lit = fixL; dis = fixD;
        } else {
          var nl = bits(5) + 257, nd = bits(5) + 1, nc = bits(4) + 4, ord = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
          var ls = new Uint8Array(320);
          for (i = 0; i < nc; i++) ls[ord[i]] = bits(3);
          var lc = mk(ls, 19);
          ls = new Uint8Array(320); i = 0;
          while (i < nl + nd) {
            var s = dec(lc);
            if (s < 16) ls[i++] = s;
            else {
              var v = 0, r;
              if (s === 16) { v = ls[i - 1]; r = 3 + bits(2); } else if (s === 17) r = 3 + bits(3); else r = 11 + bits(7);
              while (r--) ls[i++] = v;
            }
          }
          lit = mk(ls.subarray(0, nl), nl); dis = mk(ls.subarray(nl, nl + nd), nd);
        }
        for (;;) {
          var y = dec(lit);
          if (y < 256) o[q++] = y;
          else if (y === 256) break;
          else {
            y -= 257;
            var len = LB[y] + bits(LE[y]), z = dec(dis), dd = DB[z] + bits(DE[z]);
            while (len--) { o[q] = o[q - dd]; q++; }
          }
        }
      } else throw new Error("bad block");
      if (last) break;
    }
    return o;
  }
  function gunzip(buf) {
    var u = new Uint8Array(buf);
    if (typeof DecompressionStream === "function" && typeof Blob === "function" && Blob.prototype.stream) {
      return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer().then(function (a) { return new Uint8Array(a); });
    }
    return Promise.resolve(inflate(u));
  }
  function run() {
    var S = self.crypto && self.crypto.subtle;
    if (!S) throw new Error("no WebCrypto"); /* WebCrypto needs https (or localhost); the real site is https */
    var raw = b64(document.getElementById("pk").textContent.replace(/\s+/g, ""));
    var salt = raw.subarray(0, 16), iv = raw.subarray(16, 28), ct = raw.subarray(28);
    var enc = new TextEncoder(), a = enc.encode(DOMAIN), o = enc.encode(location.origin);
    var seed = new Uint8Array(a.length + 16 + o.length + 2);
    seed.set(a, 0); seed.set(salt, a.length + 1); seed.set(o, a.length + 2 + 16);
    return S.digest("SHA-256", seed).then(function (k) {
      return S.importKey("raw", k, "AES-GCM", false, ["decrypt"]);
    }).then(function (key) {
      return S.decrypt({ name: "AES-GCM", iv: iv }, key, ct);
    }).then(gunzip).then(function (plain) {
      return S.digest("SHA-256", plain).then(function (h) {
        if (hex(h) !== HASH) throw new Error("hash");
        return new TextDecoder("utf-8").decode(plain);
      });
    }).then(function (html) {
      document.open(); document.write(html); document.close();
    });
  }
  try { run().then(null, stop); } catch (e) { stop(); }
})();
