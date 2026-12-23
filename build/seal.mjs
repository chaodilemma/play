/* 用小程式公開的那一半鑰匙上鎖：node seal.mjs 內容.json 公開鑰匙.json 輸出.json */
import fs from "fs"; import zlib from "zlib"; const [, , i, k, o] = process.argv, C = globalThis.crypto.subtle, EC = { name: "ECDH", namedCurve: "P-256" }, b = u => Buffer.from(u).toString("base64");
const pub = await C.importKey("jwk", JSON.parse(fs.readFileSync(k)), EC, false, []), e = await C.generateKey(EC, true, ["deriveKey"]), key = await C.deriveKey({ name: "ECDH", public: pub }, e.privateKey, { name: "AES-GCM", length: 256 }, false, ["encrypt"]);
const iv = crypto.getRandomValues(new Uint8Array(12)), ct = await C.encrypt({ name: "AES-GCM", iv }, key, zlib.gzipSync(JSON.stringify(JSON.parse(fs.readFileSync(i)))));
fs.writeFileSync(o, JSON.stringify({ epk: await C.exportKey("jwk", e.publicKey), iv: b(iv), ct: b(ct) })); console.log(o, fs.statSync(o).size);
