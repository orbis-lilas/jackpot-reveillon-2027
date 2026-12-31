var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __esm = (fn, res, err) => function __init() {
  if (err) throw err[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// ../../work/node_modules/ws/lib/constants.js
var require_constants = __commonJS({
  "../../work/node_modules/ws/lib/constants.js"(exports2, module2) {
    "use strict";
    var BINARY_TYPES = ["nodebuffer", "arraybuffer", "fragments"];
    var hasBlob = typeof Blob !== "undefined";
    if (hasBlob) BINARY_TYPES.push("blob");
    module2.exports = {
      BINARY_TYPES,
      CLOSE_TIMEOUT: 3e4,
      EMPTY_BUFFER: Buffer.alloc(0),
      GUID: "258EAFA5-E914-47DA-95CA-C5AB0DC85B11",
      hasBlob,
      kForOnEventAttribute: /* @__PURE__ */ Symbol("kIsForOnEventAttribute"),
      kListener: /* @__PURE__ */ Symbol("kListener"),
      kStatusCode: /* @__PURE__ */ Symbol("status-code"),
      kWebSocket: /* @__PURE__ */ Symbol("websocket"),
      NOOP: () => {
      }
    };
  }
});

// ../../work/node_modules/ws/lib/buffer-util.js
var require_buffer_util = __commonJS({
  "../../work/node_modules/ws/lib/buffer-util.js"(exports2, module2) {
    "use strict";
    var { websocketMask, websocketUnmask } = require("http");
    var {
      types: { isAnyArrayBuffer }
    } = require("util");
    var { EMPTY_BUFFER } = require_constants();
    var FastBuffer = Buffer[Symbol.species];
    function concat(list, totalLength) {
      if (list.length === 0) return EMPTY_BUFFER;
      if (list.length === 1) return list[0];
      const target = Buffer.allocUnsafe(totalLength);
      let offset = 0;
      for (let i = 0; i < list.length; i++) {
        const buf = list[i];
        target.set(buf, offset);
        offset += buf.length;
      }
      if (offset < totalLength) {
        return new FastBuffer(target.buffer, target.byteOffset, offset);
      }
      return target;
    }
    function concatSlow(list, totalLength) {
      if (list.length === 0) return EMPTY_BUFFER;
      if (list.length === 1) {
        const buf = list[0];
        if (buf.length === buf.buffer.byteLength) return buf;
        const target2 = Buffer.allocUnsafeSlow(buf.length);
        target2.set(buf);
        return target2;
      }
      const target = Buffer.allocUnsafeSlow(totalLength);
      let offset = 0;
      for (let i = 0; i < list.length; i++) {
        const buf = list[i];
        target.set(buf, offset);
        offset += buf.length;
      }
      if (offset < totalLength) {
        return new FastBuffer(target.buffer, target.byteOffset, offset);
      }
      return target;
    }
    function _mask(source, mask, output, offset, length) {
      for (let i = 0; i < length; i++) {
        output[offset + i] = source[i] ^ mask[i & 3];
      }
    }
    function _unmask(buffer, mask) {
      for (let i = 0; i < buffer.length; i++) {
        buffer[i] ^= mask[i & 3];
      }
    }
    function toArrayBuffer(buf) {
      if (buf.length === buf.buffer.byteLength) {
        return buf.buffer;
      }
      return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length);
    }
    function toBuffer(data) {
      toBuffer.readOnly = true;
      if (Buffer.isBuffer(data)) return data;
      let buf;
      if (isAnyArrayBuffer(data)) {
        buf = new FastBuffer(data);
      } else if (ArrayBuffer.isView(data)) {
        buf = new FastBuffer(data.buffer, data.byteOffset, data.byteLength);
      } else {
        buf = Buffer.from(data);
        toBuffer.readOnly = false;
      }
      return buf;
    }
    module2.exports = {
      concat,
      concatSlow,
      mask: _mask,
      toArrayBuffer,
      toBuffer,
      unmask: _unmask
    };
    if (websocketMask) {
      module2.exports.mask = function(source, mask, output, offset, length) {
        if (length < 24) _mask(source, mask, output, offset, length);
        else websocketMask(source, mask, output, offset, length);
      };
      module2.exports.unmask = function(buffer, mask) {
        if (buffer.length < 24) _unmask(buffer, mask);
        else websocketUnmask(buffer, mask);
      };
    } else if (!process.env.WS_NO_BUFFER_UTIL) {
      try {
        const bufferUtil = require("bufferutil");
        module2.exports.mask = function(source, mask, output, offset, length) {
          if (length < 48) _mask(source, mask, output, offset, length);
          else bufferUtil.mask(source, mask, output, offset, length);
        };
        module2.exports.unmask = function(buffer, mask) {
          if (buffer.length < 32) _unmask(buffer, mask);
          else bufferUtil.unmask(buffer, mask);
        };
      } catch (e) {
      }
    }
  }
});

// ../../work/node_modules/ws/lib/limiter.js
var require_limiter = __commonJS({
  "../../work/node_modules/ws/lib/limiter.js"(exports2, module2) {
    "use strict";
    var kDone = /* @__PURE__ */ Symbol("kDone");
    var kRun = /* @__PURE__ */ Symbol("kRun");
    var Limiter = class {
      /**
       * Creates a new `Limiter`.
       *
       * @param {Number} [concurrency=Infinity] The maximum number of jobs allowed
       *     to run concurrently
       */
      constructor(concurrency) {
        this[kDone] = () => {
          this.pending--;
          this[kRun]();
        };
        this.concurrency = concurrency || Infinity;
        this.jobs = [];
        this.pending = 0;
      }
      /**
       * Adds a job to the queue.
       *
       * @param {Function} job The job to run
       * @public
       */
      add(job) {
        this.jobs.push(job);
        this[kRun]();
      }
      /**
       * Removes a job from the queue and runs it if possible.
       *
       * @private
       */
      [kRun]() {
        if (this.pending === this.concurrency) return;
        if (this.jobs.length) {
          const job = this.jobs.shift();
          this.pending++;
          job(this[kDone]);
        }
      }
    };
    module2.exports = Limiter;
  }
});

// ../../work/node_modules/ws/lib/permessage-deflate.js
var require_permessage_deflate = __commonJS({
  "../../work/node_modules/ws/lib/permessage-deflate.js"(exports2, module2) {
    "use strict";
    var zlib = require("zlib");
    var bufferUtil = require_buffer_util();
    var Limiter = require_limiter();
    var { kStatusCode, NOOP } = require_constants();
    var FastBuffer = Buffer[Symbol.species];
    var TRAILER = Buffer.from([0, 0, 255, 255]);
    var kPerMessageDeflate = /* @__PURE__ */ Symbol("permessage-deflate");
    var kTotalLength = /* @__PURE__ */ Symbol("total-length");
    var kCallback = /* @__PURE__ */ Symbol("callback");
    var kBuffers = /* @__PURE__ */ Symbol("buffers");
    var windowBitsRegex = /^(?:[89]|1[0-5])$/;
    var zlibLimiter;
    var PerMessageDeflate = class {
      /**
       * Creates a PerMessageDeflate instance.
       *
       * @param {Object} [options] Configuration options
       * @param {(Boolean|Number)} [options.clientMaxWindowBits] Advertise support
       *     for, or request, a custom client window size
       * @param {Boolean} [options.clientNoContextTakeover=false] Advertise/
       *     acknowledge disabling of client context takeover
       * @param {Number} [options.concurrencyLimit=10] The number of concurrent
       *     calls to zlib
       * @param {Boolean} [options.isServer=false] Create the instance in either
       *     server or client mode
       * @param {Number} [options.maxPayload=0] The maximum allowed message length
       * @param {(Boolean|Number)} [options.serverMaxWindowBits] Request/confirm the
       *     use of a custom server window size
       * @param {Boolean} [options.serverNoContextTakeover=false] Request/accept
       *     disabling of server context takeover
       * @param {Number} [options.threshold=1024] Size (in bytes) below which
       *     messages should not be compressed if context takeover is disabled
       * @param {Object} [options.zlibDeflateOptions] Options to pass to zlib on
       *     deflate
       * @param {Object} [options.zlibInflateOptions] Options to pass to zlib on
       *     inflate
       */
      constructor(options) {
        this._options = options || {};
        this._threshold = this._options.threshold !== void 0 ? this._options.threshold : 1024;
        this._maxPayload = this._options.maxPayload | 0;
        this._isServer = !!this._options.isServer;
        this._deflate = null;
        this._inflate = null;
        this.params = null;
        if (!zlibLimiter) {
          const concurrency = this._options.concurrencyLimit !== void 0 ? this._options.concurrencyLimit : 10;
          zlibLimiter = new Limiter(concurrency);
        }
      }
      /**
       * @type {String}
       */
      static get extensionName() {
        return "permessage-deflate";
      }
      /**
       * Create an extension negotiation offer.
       *
       * @return {Object} Extension parameters
       * @public
       */
      offer() {
        const params = {};
        if (this._options.serverNoContextTakeover) {
          params.server_no_context_takeover = true;
        }
        if (this._options.clientNoContextTakeover) {
          params.client_no_context_takeover = true;
        }
        if (this._options.serverMaxWindowBits) {
          params.server_max_window_bits = this._options.serverMaxWindowBits;
        }
        if (this._options.clientMaxWindowBits) {
          params.client_max_window_bits = this._options.clientMaxWindowBits;
        } else if (this._options.clientMaxWindowBits == null) {
          params.client_max_window_bits = true;
        }
        return params;
      }
      /**
       * Accept an extension negotiation offer/response.
       *
       * @param {Array} configurations The extension negotiation offers/response
       * @return {Object} Accepted configuration
       * @public
       */
      accept(configurations) {
        configurations = this.normalizeParams(configurations);
        this.params = this._isServer ? this.acceptAsServer(configurations) : this.acceptAsClient(configurations);
        return this.params;
      }
      /**
       * Releases all resources used by the extension.
       *
       * @public
       */
      cleanup() {
        if (this._inflate) {
          this._inflate.close();
          this._inflate = null;
        }
        if (this._deflate) {
          const callback = this._deflate[kCallback];
          this._deflate.close();
          this._deflate = null;
          if (callback) {
            callback(
              new Error(
                "The deflate stream was closed while data was being processed"
              )
            );
          }
        }
      }
      /**
       *  Accept an extension negotiation offer.
       *
       * @param {Array} offers The extension negotiation offers
       * @return {Object} Accepted configuration
       * @private
       */
      acceptAsServer(offers) {
        const opts = this._options;
        const accepted = offers.find((params) => {
          if (opts.serverNoContextTakeover === false && params.server_no_context_takeover || params.server_max_window_bits && (opts.serverMaxWindowBits === false || typeof opts.serverMaxWindowBits === "number" && opts.serverMaxWindowBits > params.server_max_window_bits) || typeof opts.clientMaxWindowBits === "number" && (typeof params.client_max_window_bits === "number" ? opts.clientMaxWindowBits > params.client_max_window_bits : !params.client_max_window_bits)) {
            return false;
          }
          return true;
        });
        if (!accepted) {
          throw new Error("None of the extension offers can be accepted");
        }
        if (opts.serverNoContextTakeover) {
          accepted.server_no_context_takeover = true;
        }
        if (opts.clientNoContextTakeover) {
          accepted.client_no_context_takeover = true;
        }
        if (typeof opts.serverMaxWindowBits === "number") {
          accepted.server_max_window_bits = opts.serverMaxWindowBits;
        }
        if (typeof opts.clientMaxWindowBits === "number") {
          accepted.client_max_window_bits = opts.clientMaxWindowBits;
        } else if (accepted.client_max_window_bits === true || opts.clientMaxWindowBits === false) {
          delete accepted.client_max_window_bits;
        }
        return accepted;
      }
      /**
       * Accept the extension negotiation response.
       *
       * @param {Array} response The extension negotiation response
       * @return {Object} Accepted configuration
       * @private
       */
      acceptAsClient(response) {
        if (response.length > 1) {
          throw new Error("Multiple extension negotiation responses");
        }
        const params = response[0];
        if (!params.client_no_context_takeover) {
          if (this._options.clientNoContextTakeover) {
            params.client_no_context_takeover = true;
          }
        } else if (this._options.clientNoContextTakeover === false) {
          throw new Error('Unexpected parameter "client_no_context_takeover"');
        }
        if (this._options.serverNoContextTakeover && !params.server_no_context_takeover) {
          throw new Error('Missing parameter "server_no_context_takeover"');
        }
        if (!params.client_max_window_bits) {
          if (typeof this._options.clientMaxWindowBits === "number") {
            params.client_max_window_bits = this._options.clientMaxWindowBits;
          }
        } else if (this._options.clientMaxWindowBits === false || typeof this._options.clientMaxWindowBits === "number" && params.client_max_window_bits > this._options.clientMaxWindowBits) {
          throw new Error(
            'Unexpected or invalid parameter "client_max_window_bits"'
          );
        }
        if (typeof this._options.serverMaxWindowBits === "number" && (!params.server_max_window_bits || params.server_max_window_bits > this._options.serverMaxWindowBits)) {
          throw new Error('Missing or invalid parameter "server_max_window_bits"');
        }
        return params;
      }
      /**
       * Normalize parameters.
       *
       * @param {Array} configurations The extension negotiation offers/response
       * @return {Array} The offers/response with normalized parameters
       * @private
       */
      normalizeParams(configurations) {
        configurations.forEach((params) => {
          Object.keys(params).forEach((key) => {
            let value = params[key];
            if (value.length > 1) {
              throw new Error(`Parameter "${key}" must have only a single value`);
            }
            value = value[0];
            if (key === "client_max_window_bits") {
              if (value !== true) {
                if (!windowBitsRegex.test(value)) {
                  throw new TypeError(
                    `Invalid value for parameter "${key}": ${value}`
                  );
                }
                value = +value;
              } else if (!this._isServer) {
                throw new TypeError(
                  `Invalid value for parameter "${key}": ${value}`
                );
              }
            } else if (key === "server_max_window_bits") {
              if (!windowBitsRegex.test(value)) {
                throw new TypeError(
                  `Invalid value for parameter "${key}": ${value}`
                );
              }
              value = +value;
            } else if (key === "client_no_context_takeover" || key === "server_no_context_takeover") {
              if (value !== true) {
                throw new TypeError(
                  `Invalid value for parameter "${key}": ${value}`
                );
              }
            } else {
              throw new Error(`Unknown parameter "${key}"`);
            }
            params[key] = value;
          });
        });
        return configurations;
      }
      /**
       * Decompress data. Concurrency limited.
       *
       * @param {Buffer} data Compressed data
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @public
       */
      decompress(data, fin, callback) {
        zlibLimiter.add((done) => {
          this._decompress(data, fin, (err, result) => {
            done();
            callback(err, result);
          });
        });
      }
      /**
       * Compress data. Concurrency limited.
       *
       * @param {(Buffer|String)} data Data to compress
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @public
       */
      compress(data, fin, callback) {
        zlibLimiter.add((done) => {
          this._compress(data, fin, (err, result) => {
            done();
            callback(err, result);
          });
        });
      }
      /**
       * Decompress data.
       *
       * @param {Buffer} data Compressed data
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @private
       */
      _decompress(data, fin, callback) {
        const endpoint = this._isServer ? "client" : "server";
        if (!this._inflate) {
          const key = `${endpoint}_max_window_bits`;
          const windowBits = typeof this.params[key] !== "number" ? zlib.Z_DEFAULT_WINDOWBITS : this.params[key];
          this._inflate = zlib.createInflateRaw({
            ...this._options.zlibInflateOptions,
            windowBits
          });
          this._inflate[kPerMessageDeflate] = this;
          this._inflate[kTotalLength] = 0;
          this._inflate[kBuffers] = [];
          this._inflate.on("error", inflateOnError);
          this._inflate.on("data", inflateOnData);
        }
        this._inflate[kCallback] = callback;
        this._inflate.write(data);
        if (fin) this._inflate.write(TRAILER);
        this._inflate.flush(() => {
          if (!this._inflate) {
            return;
          }
          const concat = fin ? bufferUtil.concat : bufferUtil.concatSlow;
          const data2 = concat(this._inflate[kBuffers], this._inflate[kTotalLength]);
          if (this._inflate._readableState.endEmitted) {
            this._inflate.close();
            this._inflate = null;
          } else {
            this._inflate[kTotalLength] = 0;
            this._inflate[kBuffers] = [];
            if (fin && this.params[`${endpoint}_no_context_takeover`]) {
              this._inflate.reset();
            }
          }
          callback(null, data2);
        });
      }
      /**
       * Compress data.
       *
       * @param {(Buffer|String)} data Data to compress
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @private
       */
      _compress(data, fin, callback) {
        const endpoint = this._isServer ? "server" : "client";
        if (!this._deflate) {
          const key = `${endpoint}_max_window_bits`;
          const windowBits = typeof this.params[key] !== "number" ? zlib.Z_DEFAULT_WINDOWBITS : this.params[key];
          this._deflate = zlib.createDeflateRaw({
            ...this._options.zlibDeflateOptions,
            windowBits
          });
          this._deflate[kTotalLength] = 0;
          this._deflate[kBuffers] = [];
          this._deflate.on("data", deflateOnData);
        }
        this._deflate[kCallback] = callback;
        this._deflate.write(data);
        this._deflate.flush(zlib.Z_SYNC_FLUSH, () => {
          if (!this._deflate) {
            return;
          }
          let data2 = bufferUtil.concat(
            this._deflate[kBuffers],
            this._deflate[kTotalLength]
          );
          if (fin) {
            data2 = new FastBuffer(data2.buffer, data2.byteOffset, data2.length - 4);
          }
          this._deflate[kCallback] = null;
          this._deflate[kTotalLength] = 0;
          this._deflate[kBuffers] = [];
          if (fin && this.params[`${endpoint}_no_context_takeover`]) {
            this._deflate.reset();
          }
          callback(null, data2);
        });
      }
    };
    module2.exports = PerMessageDeflate;
    function deflateOnData(chunk) {
      this[kBuffers].push(chunk);
      this[kTotalLength] += chunk.length;
    }
    function inflateOnData(chunk) {
      this[kTotalLength] += chunk.length;
      if (this[kPerMessageDeflate]._maxPayload < 1 || this[kTotalLength] <= this[kPerMessageDeflate]._maxPayload) {
        this[kBuffers].push(chunk);
        return;
      }
      this.removeListener("data", inflateOnData);
      this.removeListener("error", inflateOnError);
      this.on("error", NOOP);
      this.close();
      this[kPerMessageDeflate]._inflate = null;
      const err = new RangeError("Max payload size exceeded");
      err.code = "WS_ERR_UNSUPPORTED_MESSAGE_LENGTH";
      err[kStatusCode] = 1009;
      this[kCallback](err);
    }
    function inflateOnError(err) {
      this[kPerMessageDeflate]._inflate = null;
      err[kStatusCode] = 1007;
      this[kCallback](err);
    }
  }
});

// ../../work/node_modules/ws/lib/validation.js
var require_validation = __commonJS({
  "../../work/node_modules/ws/lib/validation.js"(exports2, module2) {
    "use strict";
    var { isUtf8 } = require("buffer");
    var { hasBlob } = require_constants();
    var tokenChars = [
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      // 0 - 15
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      // 16 - 31
      0,
      1,
      0,
      1,
      1,
      1,
      1,
      1,
      0,
      0,
      1,
      1,
      0,
      1,
      1,
      0,
      // 32 - 47
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      0,
      0,
      0,
      0,
      0,
      0,
      // 48 - 63
      0,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      // 64 - 79
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      0,
      0,
      0,
      1,
      1,
      // 80 - 95
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      // 96 - 111
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      0,
      1,
      0,
      1,
      0
      // 112 - 127
    ];
    function isValidStatusCode(code) {
      return code >= 1e3 && code <= 1014 && code !== 1004 && code !== 1005 && code !== 1006 || code >= 3e3 && code <= 4999;
    }
    function _isValidUTF8(buf) {
      const len = buf.length;
      let i = 0;
      while (i < len) {
        if ((buf[i] & 128) === 0) {
          i++;
        } else if ((buf[i] & 224) === 192) {
          if (i + 1 === len || (buf[i + 1] & 192) !== 128 || (buf[i] & 254) === 192) {
            return false;
          }
          i += 2;
        } else if ((buf[i] & 240) === 224) {
          if (i + 2 >= len || (buf[i + 1] & 192) !== 128 || (buf[i + 2] & 192) !== 128 || buf[i] === 224 && (buf[i + 1] & 224) === 128 || // Overlong
          buf[i] === 237 && (buf[i + 1] & 224) === 160) {
            return false;
          }
          i += 3;
        } else if ((buf[i] & 248) === 240) {
          if (i + 3 >= len || (buf[i + 1] & 192) !== 128 || (buf[i + 2] & 192) !== 128 || (buf[i + 3] & 192) !== 128 || buf[i] === 240 && (buf[i + 1] & 240) === 128 || // Overlong
          buf[i] === 244 && buf[i + 1] > 143 || buf[i] > 244) {
            return false;
          }
          i += 4;
        } else {
          return false;
        }
      }
      return true;
    }
    function isBlob(value) {
      return hasBlob && typeof value === "object" && typeof value.arrayBuffer === "function" && typeof value.type === "string" && typeof value.stream === "function" && (value[Symbol.toStringTag] === "Blob" || value[Symbol.toStringTag] === "File");
    }
    module2.exports = {
      isBlob,
      isValidStatusCode,
      isValidUTF8: _isValidUTF8,
      tokenChars
    };
    if (isUtf8) {
      module2.exports.isValidUTF8 = function(buf) {
        return buf.length < 24 ? _isValidUTF8(buf) : isUtf8(buf);
      };
    } else if (!process.env.WS_NO_UTF_8_VALIDATE) {
      try {
        const isValidUTF8 = require("utf-8-validate");
        module2.exports.isValidUTF8 = function(buf) {
          return buf.length < 32 ? _isValidUTF8(buf) : isValidUTF8(buf);
        };
      } catch (e) {
      }
    }
  }
});

// ../../work/node_modules/ws/lib/receiver.js
var require_receiver = __commonJS({
  "../../work/node_modules/ws/lib/receiver.js"(exports2, module2) {
    "use strict";
    var { Writable } = require("stream");
    var PerMessageDeflate = require_permessage_deflate();
    var {
      BINARY_TYPES,
      EMPTY_BUFFER,
      kStatusCode,
      kWebSocket
    } = require_constants();
    var { concat, toArrayBuffer, unmask } = require_buffer_util();
    var { isValidStatusCode, isValidUTF8 } = require_validation();
    var FastBuffer = Buffer[Symbol.species];
    var GET_INFO = 0;
    var GET_PAYLOAD_LENGTH_16 = 1;
    var GET_PAYLOAD_LENGTH_64 = 2;
    var GET_MASK = 3;
    var GET_DATA = 4;
    var INFLATING = 5;
    var DEFER_EVENT = 6;
    var Receiver = class extends Writable {
      /**
       * Creates a Receiver instance.
       *
       * @param {Object} [options] Options object
       * @param {Boolean} [options.allowSynchronousEvents=true] Specifies whether
       *     any of the `'message'`, `'ping'`, and `'pong'` events can be emitted
       *     multiple times in the same tick
       * @param {String} [options.binaryType=nodebuffer] The type for binary data
       * @param {Object} [options.extensions] An object containing the negotiated
       *     extensions
       * @param {Boolean} [options.isServer=false] Specifies whether to operate in
       *     client or server mode
       * @param {Number} [options.maxBufferedChunks=0] The maximum number of
       *     buffered data chunks
       * @param {Number} [options.maxFragments=0] The maximum number of message
       *     fragments
       * @param {Number} [options.maxPayload=0] The maximum allowed message length
       * @param {Boolean} [options.skipUTF8Validation=false] Specifies whether or
       *     not to skip UTF-8 validation for text and close messages
       */
      constructor(options = {}) {
        super();
        this._allowSynchronousEvents = options.allowSynchronousEvents !== void 0 ? options.allowSynchronousEvents : true;
        this._binaryType = options.binaryType || BINARY_TYPES[0];
        this._extensions = options.extensions || {};
        this._isServer = !!options.isServer;
        this._maxBufferedChunks = options.maxBufferedChunks | 0;
        this._maxFragments = options.maxFragments | 0;
        this._maxPayload = options.maxPayload | 0;
        this._skipUTF8Validation = !!options.skipUTF8Validation;
        this[kWebSocket] = void 0;
        this._bufferedBytes = 0;
        this._buffers = [];
        this._headIndex = 0;
        this._compressed = false;
        this._payloadLength = 0;
        this._mask = void 0;
        this._fragmented = 0;
        this._masked = false;
        this._fin = false;
        this._opcode = 0;
        this._totalPayloadLength = 0;
        this._messageLength = 0;
        this._numFragments = 0;
        this._fragments = [];
        this._errored = false;
        this._loop = false;
        this._state = GET_INFO;
      }
      /**
       * Implements `Writable.prototype._write()`.
       *
       * @param {Buffer} chunk The chunk of data to write
       * @param {String} encoding The character encoding of `chunk`
       * @param {Function} cb Callback
       * @private
       */
      _write(chunk, encoding, cb) {
        if (this._errored || this._opcode === 8 && this._state === GET_INFO) {
          cb();
          return;
        }
        if (this._maxBufferedChunks > 0 && this._buffers.length >= this._maxBufferedChunks) {
          cb(
            this.createError(
              RangeError,
              "Too many buffered chunks",
              false,
              1008,
              "WS_ERR_TOO_MANY_BUFFERED_PARTS"
            )
          );
          return;
        }
        this._bufferedBytes += chunk.length;
        this._buffers.push(chunk);
        this.startLoop(cb);
      }
      /**
       * Consumes `n` bytes from the buffered data.
       *
       * @param {Number} n The number of bytes to consume
       * @return {Buffer} The consumed bytes
       * @private
       */
      consume(n) {
        this._bufferedBytes -= n;
        const head = this._buffers[this._headIndex];
        if (n === head.length) {
          this._headIndex++;
          if (!this._fin && !this._compressed && this._state === GET_DATA && head.length !== head.buffer.byteLength) {
            const dst2 = Buffer.allocUnsafeSlow(n);
            dst2.set(head);
            return dst2;
          }
          return head;
        }
        if (n < head.length) {
          this._buffers[this._headIndex] = new FastBuffer(
            head.buffer,
            head.byteOffset + n,
            head.length - n
          );
          if (!this._fin && !this._compressed && this._state === GET_DATA) {
            const dst2 = Buffer.allocUnsafeSlow(n);
            dst2.set(new Uint8Array(head.buffer, head.byteOffset, n));
            return dst2;
          }
          return new FastBuffer(head.buffer, head.byteOffset, n);
        }
        let dst;
        if (!this._fin && !this._compressed && this._state === GET_DATA) {
          dst = Buffer.allocUnsafeSlow(n);
        } else {
          dst = Buffer.allocUnsafe(n);
        }
        do {
          const buf = this._buffers[this._headIndex];
          const offset = dst.length - n;
          if (n >= buf.length) {
            dst.set(buf, offset);
            this._headIndex++;
          } else {
            dst.set(new Uint8Array(buf.buffer, buf.byteOffset, n), offset);
            this._buffers[this._headIndex] = new FastBuffer(
              buf.buffer,
              buf.byteOffset + n,
              buf.length - n
            );
          }
          n -= buf.length;
        } while (n > 0);
        return dst;
      }
      /**
       * Flushes already consumed buffers.
       *
       * @private
       */
      flushConsumedBuffers() {
        if (this._headIndex === 0) return;
        this._buffers.splice(0, this._headIndex);
        this._headIndex = 0;
      }
      /**
       * Starts the parsing loop.
       *
       * @param {Function} cb Callback
       * @private
       */
      startLoop(cb) {
        this._loop = true;
        do {
          switch (this._state) {
            case GET_INFO:
              this.getInfo(cb);
              break;
            case GET_PAYLOAD_LENGTH_16:
              this.getPayloadLength16(cb);
              break;
            case GET_PAYLOAD_LENGTH_64:
              this.getPayloadLength64(cb);
              break;
            case GET_MASK:
              this.getMask();
              break;
            case GET_DATA:
              this.getData(cb);
              break;
            case INFLATING:
            case DEFER_EVENT:
              this.flushConsumedBuffers();
              this._loop = false;
              return;
          }
        } while (this._loop);
        this.flushConsumedBuffers();
        if (!this._errored) cb();
      }
      /**
       * Reads the first two bytes of a frame.
       *
       * @param {Function} cb Callback
       * @private
       */
      getInfo(cb) {
        if (this._bufferedBytes < 2) {
          this._loop = false;
          return;
        }
        let buf = this._buffers[this._headIndex];
        if (buf.length > 2) {
          this._bufferedBytes -= 2;
          this._buffers[this._headIndex] = new FastBuffer(
            buf.buffer,
            buf.byteOffset + 2,
            buf.length - 2
          );
        } else {
          buf = this.consume(2);
        }
        if ((buf[0] & 48) !== 0) {
          const error = this.createError(
            RangeError,
            "RSV2 and RSV3 must be clear",
            true,
            1002,
            "WS_ERR_UNEXPECTED_RSV_2_3"
          );
          cb(error);
          return;
        }
        const compressed = (buf[0] & 64) === 64;
        if (compressed && !this._extensions[PerMessageDeflate.extensionName]) {
          const error = this.createError(
            RangeError,
            "RSV1 must be clear",
            true,
            1002,
            "WS_ERR_UNEXPECTED_RSV_1"
          );
          cb(error);
          return;
        }
        this._fin = (buf[0] & 128) === 128;
        this._opcode = buf[0] & 15;
        this._payloadLength = buf[1] & 127;
        if (this._opcode === 0) {
          if (compressed) {
            const error = this.createError(
              RangeError,
              "RSV1 must be clear",
              true,
              1002,
              "WS_ERR_UNEXPECTED_RSV_1"
            );
            cb(error);
            return;
          }
          if (!this._fragmented) {
            const error = this.createError(
              RangeError,
              "invalid opcode 0",
              true,
              1002,
              "WS_ERR_INVALID_OPCODE"
            );
            cb(error);
            return;
          }
          this._opcode = this._fragmented;
        } else if (this._opcode === 1 || this._opcode === 2) {
          if (this._fragmented) {
            const error = this.createError(
              RangeError,
              `invalid opcode ${this._opcode}`,
              true,
              1002,
              "WS_ERR_INVALID_OPCODE"
            );
            cb(error);
            return;
          }
          this._compressed = compressed;
        } else if (this._opcode > 7 && this._opcode < 11) {
          if (!this._fin) {
            const error = this.createError(
              RangeError,
              "FIN must be set",
              true,
              1002,
              "WS_ERR_EXPECTED_FIN"
            );
            cb(error);
            return;
          }
          if (compressed) {
            const error = this.createError(
              RangeError,
              "RSV1 must be clear",
              true,
              1002,
              "WS_ERR_UNEXPECTED_RSV_1"
            );
            cb(error);
            return;
          }
          if (this._payloadLength > 125 || this._opcode === 8 && this._payloadLength === 1) {
            const error = this.createError(
              RangeError,
              `invalid payload length ${this._payloadLength}`,
              true,
              1002,
              "WS_ERR_INVALID_CONTROL_PAYLOAD_LENGTH"
            );
            cb(error);
            return;
          }
        } else {
          const error = this.createError(
            RangeError,
            `invalid opcode ${this._opcode}`,
            true,
            1002,
            "WS_ERR_INVALID_OPCODE"
          );
          cb(error);
          return;
        }
        if (!this._fin && !this._fragmented) this._fragmented = this._opcode;
        this._masked = (buf[1] & 128) === 128;
        if (this._isServer) {
          if (!this._masked) {
            const error = this.createError(
              RangeError,
              "MASK must be set",
              true,
              1002,
              "WS_ERR_EXPECTED_MASK"
            );
            cb(error);
            return;
          }
        } else if (this._masked) {
          const error = this.createError(
            RangeError,
            "MASK must be clear",
            true,
            1002,
            "WS_ERR_UNEXPECTED_MASK"
          );
          cb(error);
          return;
        }
        if (this._payloadLength === 126) this._state = GET_PAYLOAD_LENGTH_16;
        else if (this._payloadLength === 127) this._state = GET_PAYLOAD_LENGTH_64;
        else this.haveLength(cb);
      }
      /**
       * Gets extended payload length (7+16).
       *
       * @param {Function} cb Callback
       * @private
       */
      getPayloadLength16(cb) {
        if (this._bufferedBytes < 2) {
          this._loop = false;
          return;
        }
        this._payloadLength = this.consume(2).readUInt16BE(0);
        this.haveLength(cb);
      }
      /**
       * Gets extended payload length (7+64).
       *
       * @param {Function} cb Callback
       * @private
       */
      getPayloadLength64(cb) {
        if (this._bufferedBytes < 8) {
          this._loop = false;
          return;
        }
        const buf = this.consume(8);
        const num = buf.readUInt32BE(0);
        if (num > Math.pow(2, 53 - 32) - 1) {
          const error = this.createError(
            RangeError,
            "Unsupported WebSocket frame: payload length > 2^53 - 1",
            false,
            1009,
            "WS_ERR_UNSUPPORTED_DATA_PAYLOAD_LENGTH"
          );
          cb(error);
          return;
        }
        this._payloadLength = num * Math.pow(2, 32) + buf.readUInt32BE(4);
        this.haveLength(cb);
      }
      /**
       * Payload length has been read.
       *
       * @param {Function} cb Callback
       * @private
       */
      haveLength(cb) {
        if (this._payloadLength && this._opcode < 8) {
          this._totalPayloadLength += this._payloadLength;
          if (this._totalPayloadLength > this._maxPayload && this._maxPayload > 0) {
            const error = this.createError(
              RangeError,
              "Max payload size exceeded",
              false,
              1009,
              "WS_ERR_UNSUPPORTED_MESSAGE_LENGTH"
            );
            cb(error);
            return;
          }
        }
        if (this._masked) this._state = GET_MASK;
        else this._state = GET_DATA;
      }
      /**
       * Reads mask bytes.
       *
       * @private
       */
      getMask() {
        if (this._bufferedBytes < 4) {
          this._loop = false;
          return;
        }
        this._mask = this.consume(4);
        this._state = GET_DATA;
      }
      /**
       * Reads data bytes.
       *
       * @param {Function} cb Callback
       * @private
       */
      getData(cb) {
        let data = EMPTY_BUFFER;
        if (this._payloadLength) {
          if (this._bufferedBytes < this._payloadLength) {
            this._loop = false;
            return;
          }
          data = this.consume(this._payloadLength);
          if (this._masked && (this._mask[0] | this._mask[1] | this._mask[2] | this._mask[3]) !== 0) {
            unmask(data, this._mask);
          }
        }
        this._mask = void 0;
        if (this._opcode > 7) {
          this.controlMessage(data, cb);
          return;
        }
        if (this._maxFragments > 0 && ++this._numFragments > this._maxFragments) {
          const error = this.createError(
            RangeError,
            "Too many message fragments",
            false,
            1008,
            "WS_ERR_TOO_MANY_BUFFERED_PARTS"
          );
          cb(error);
          return;
        }
        if (this._compressed) {
          this._state = INFLATING;
          this.decompress(data, cb);
          return;
        }
        if (data.length) {
          this._messageLength = this._totalPayloadLength;
          this._fragments.push(data);
        }
        this.dataMessage(cb);
      }
      /**
       * Decompresses data.
       *
       * @param {Buffer} data Compressed data
       * @param {Function} cb Callback
       * @private
       */
      decompress(data, cb) {
        const perMessageDeflate = this._extensions[PerMessageDeflate.extensionName];
        perMessageDeflate.decompress(data, this._fin, (err, buf) => {
          if (err) return cb(err);
          if (buf.length) {
            this._messageLength += buf.length;
            if (this._messageLength > this._maxPayload && this._maxPayload > 0) {
              const error = this.createError(
                RangeError,
                "Max payload size exceeded",
                false,
                1009,
                "WS_ERR_UNSUPPORTED_MESSAGE_LENGTH"
              );
              cb(error);
              return;
            }
            this._fragments.push(buf);
          }
          this.dataMessage(cb);
          if (this._state === GET_INFO) this.startLoop(cb);
        });
      }
      /**
       * Handles a data message.
       *
       * @param {Function} cb Callback
       * @private
       */
      dataMessage(cb) {
        if (!this._fin) {
          this._state = GET_INFO;
          return;
        }
        const messageLength = this._messageLength;
        const fragments = this._fragments;
        this._totalPayloadLength = 0;
        this._messageLength = 0;
        this._fragmented = 0;
        this._numFragments = 0;
        this._fragments = [];
        if (this._opcode === 2) {
          let data;
          if (this._binaryType === "nodebuffer") {
            data = concat(fragments, messageLength);
          } else if (this._binaryType === "arraybuffer") {
            data = toArrayBuffer(concat(fragments, messageLength));
          } else if (this._binaryType === "blob") {
            data = new Blob(fragments);
          } else {
            data = fragments;
          }
          if (this._allowSynchronousEvents) {
            this.emit("message", data, true);
            this._state = GET_INFO;
          } else {
            this._state = DEFER_EVENT;
            setImmediate(() => {
              this.emit("message", data, true);
              this._state = GET_INFO;
              this.startLoop(cb);
            });
          }
        } else {
          const buf = concat(fragments, messageLength);
          if (!this._skipUTF8Validation && !isValidUTF8(buf)) {
            const error = this.createError(
              Error,
              "invalid UTF-8 sequence",
              true,
              1007,
              "WS_ERR_INVALID_UTF8"
            );
            cb(error);
            return;
          }
          if (this._state === INFLATING || this._allowSynchronousEvents) {
            this.emit("message", buf, false);
            this._state = GET_INFO;
          } else {
            this._state = DEFER_EVENT;
            setImmediate(() => {
              this.emit("message", buf, false);
              this._state = GET_INFO;
              this.startLoop(cb);
            });
          }
        }
      }
      /**
       * Handles a control message.
       *
       * @param {Buffer} data Data to handle
       * @return {(Error|RangeError|undefined)} A possible error
       * @private
       */
      controlMessage(data, cb) {
        if (this._opcode === 8) {
          if (data.length === 0) {
            this._loop = false;
            this.emit("conclude", 1005, EMPTY_BUFFER);
            this.end();
          } else {
            const code = data.readUInt16BE(0);
            if (!isValidStatusCode(code)) {
              const error = this.createError(
                RangeError,
                `invalid status code ${code}`,
                true,
                1002,
                "WS_ERR_INVALID_CLOSE_CODE"
              );
              cb(error);
              return;
            }
            const buf = new FastBuffer(
              data.buffer,
              data.byteOffset + 2,
              data.length - 2
            );
            if (!this._skipUTF8Validation && !isValidUTF8(buf)) {
              const error = this.createError(
                Error,
                "invalid UTF-8 sequence",
                true,
                1007,
                "WS_ERR_INVALID_UTF8"
              );
              cb(error);
              return;
            }
            this._loop = false;
            this.emit("conclude", code, buf);
            this.end();
          }
          this._state = GET_INFO;
          return;
        }
        if (this._allowSynchronousEvents) {
          this.emit(this._opcode === 9 ? "ping" : "pong", data);
          this._state = GET_INFO;
        } else {
          this._state = DEFER_EVENT;
          setImmediate(() => {
            this.emit(this._opcode === 9 ? "ping" : "pong", data);
            this._state = GET_INFO;
            this.startLoop(cb);
          });
        }
      }
      /**
       * Builds an error object.
       *
       * @param {function(new:Error|RangeError)} ErrorCtor The error constructor
       * @param {String} message The error message
       * @param {Boolean} prefix Specifies whether or not to add a default prefix to
       *     `message`
       * @param {Number} statusCode The status code
       * @param {String} errorCode The exposed error code
       * @return {(Error|RangeError)} The error
       * @private
       */
      createError(ErrorCtor, message, prefix, statusCode, errorCode) {
        this._loop = false;
        this._errored = true;
        const err = new ErrorCtor(
          prefix ? `Invalid WebSocket frame: ${message}` : message
        );
        Error.captureStackTrace(err, this.createError);
        err.code = errorCode;
        err[kStatusCode] = statusCode;
        return err;
      }
    };
    module2.exports = Receiver;
  }
});

// ../../work/node_modules/ws/lib/sender.js
var require_sender = __commonJS({
  "../../work/node_modules/ws/lib/sender.js"(exports2, module2) {
    "use strict";
    var { Duplex } = require("stream");
    var { randomFillSync } = require("crypto");
    var {
      types: { isUint8Array }
    } = require("util");
    var PerMessageDeflate = require_permessage_deflate();
    var { EMPTY_BUFFER, kWebSocket, NOOP } = require_constants();
    var { isBlob, isValidStatusCode } = require_validation();
    var { mask: applyMask, toBuffer } = require_buffer_util();
    var kByteLength = /* @__PURE__ */ Symbol("kByteLength");
    var maskBuffer = Buffer.alloc(4);
    var RANDOM_POOL_SIZE = 8 * 1024;
    var randomPool;
    var randomPoolPointer = RANDOM_POOL_SIZE;
    var DEFAULT = 0;
    var DEFLATING = 1;
    var GET_BLOB_DATA = 2;
    var Sender = class _Sender {
      /**
       * Creates a Sender instance.
       *
       * @param {Duplex} socket The connection socket
       * @param {Object} [extensions] An object containing the negotiated extensions
       * @param {Function} [generateMask] The function used to generate the masking
       *     key
       */
      constructor(socket, extensions, generateMask) {
        this._extensions = extensions || {};
        if (generateMask) {
          this._generateMask = generateMask;
          this._maskBuffer = Buffer.alloc(4);
        }
        this._socket = socket;
        this._firstFragment = true;
        this._compress = false;
        this._bufferedBytes = 0;
        this._queue = [];
        this._state = DEFAULT;
        this.onerror = NOOP;
        this[kWebSocket] = void 0;
      }
      /**
       * Frames a piece of data according to the HyBi WebSocket protocol.
       *
       * @param {(Buffer|String)} data The data to frame
       * @param {Object} options Options object
       * @param {Boolean} [options.fin=false] Specifies whether or not to set the
       *     FIN bit
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Buffer} [options.maskBuffer] The buffer used to store the masking
       *     key
       * @param {Number} options.opcode The opcode
       * @param {Boolean} [options.readOnly=false] Specifies whether `data` can be
       *     modified
       * @param {Boolean} [options.rsv1=false] Specifies whether or not to set the
       *     RSV1 bit
       * @return {(Buffer|String)[]} The framed data
       * @public
       */
      static frame(data, options) {
        let mask;
        let merge = false;
        let offset = 2;
        let skipMasking = false;
        if (options.mask) {
          mask = options.maskBuffer || maskBuffer;
          if (options.generateMask) {
            options.generateMask(mask);
          } else {
            if (randomPoolPointer === RANDOM_POOL_SIZE) {
              if (randomPool === void 0) {
                randomPool = Buffer.alloc(RANDOM_POOL_SIZE);
              }
              randomFillSync(randomPool, 0, RANDOM_POOL_SIZE);
              randomPoolPointer = 0;
            }
            mask[0] = randomPool[randomPoolPointer++];
            mask[1] = randomPool[randomPoolPointer++];
            mask[2] = randomPool[randomPoolPointer++];
            mask[3] = randomPool[randomPoolPointer++];
          }
          skipMasking = (mask[0] | mask[1] | mask[2] | mask[3]) === 0;
          offset = 6;
        }
        let dataLength;
        if (typeof data === "string") {
          if ((!options.mask || skipMasking) && options[kByteLength] !== void 0) {
            dataLength = options[kByteLength];
          } else {
            data = Buffer.from(data);
            dataLength = data.length;
          }
        } else {
          dataLength = data.length;
          merge = options.mask && options.readOnly && !skipMasking;
        }
        let payloadLength = dataLength;
        if (dataLength >= 65536) {
          offset += 8;
          payloadLength = 127;
        } else if (dataLength > 125) {
          offset += 2;
          payloadLength = 126;
        }
        const target = Buffer.allocUnsafe(merge ? dataLength + offset : offset);
        target[0] = options.fin ? options.opcode | 128 : options.opcode;
        if (options.rsv1) target[0] |= 64;
        target[1] = payloadLength;
        if (payloadLength === 126) {
          target.writeUInt16BE(dataLength, 2);
        } else if (payloadLength === 127) {
          target[2] = target[3] = 0;
          target.writeUIntBE(dataLength, 4, 6);
        }
        if (!options.mask) {
          return dataLength ? [target, data] : [target];
        }
        target[1] |= 128;
        target[offset - 4] = mask[0];
        target[offset - 3] = mask[1];
        target[offset - 2] = mask[2];
        target[offset - 1] = mask[3];
        if (!dataLength) return [target];
        if (skipMasking) return [target, data];
        if (merge) {
          applyMask(data, mask, target, offset, dataLength);
          return [target];
        }
        applyMask(data, mask, data, 0, dataLength);
        return [target, data];
      }
      /**
       * Sends a close message to the other peer.
       *
       * @param {Number} [code] The status code component of the body
       * @param {(String|Buffer)} [data] The message component of the body
       * @param {Boolean} [mask=false] Specifies whether or not to mask the message
       * @param {Function} [cb] Callback
       * @public
       */
      close(code, data, mask, cb) {
        let buf;
        if (code === void 0) {
          buf = EMPTY_BUFFER;
        } else if (typeof code !== "number" || !isValidStatusCode(code)) {
          throw new TypeError("First argument must be a valid error code number");
        } else if (data === void 0 || !data.length) {
          buf = Buffer.allocUnsafe(2);
          buf.writeUInt16BE(code, 0);
        } else {
          const length = Buffer.byteLength(data);
          if (length > 123) {
            throw new RangeError("The message must not be greater than 123 bytes");
          }
          buf = Buffer.allocUnsafe(2 + length);
          buf.writeUInt16BE(code, 0);
          if (typeof data === "string") {
            buf.write(data, 2);
          } else if (isUint8Array(data)) {
            buf.set(data, 2);
          } else {
            throw new TypeError("Second argument must be a string or a Uint8Array");
          }
        }
        const options = {
          [kByteLength]: buf.length,
          fin: true,
          generateMask: this._generateMask,
          mask,
          maskBuffer: this._maskBuffer,
          opcode: 8,
          readOnly: false,
          rsv1: false
        };
        if (this._state !== DEFAULT) {
          this.enqueue([this.dispatch, buf, false, options, cb]);
        } else {
          this.sendFrame(_Sender.frame(buf, options), cb);
        }
      }
      /**
       * Sends a ping message to the other peer.
       *
       * @param {*} data The message to send
       * @param {Boolean} [mask=false] Specifies whether or not to mask `data`
       * @param {Function} [cb] Callback
       * @public
       */
      ping(data, mask, cb) {
        let byteLength;
        let readOnly;
        if (typeof data === "string") {
          byteLength = Buffer.byteLength(data);
          readOnly = false;
        } else if (isBlob(data)) {
          byteLength = data.size;
          readOnly = false;
        } else {
          data = toBuffer(data);
          byteLength = data.length;
          readOnly = toBuffer.readOnly;
        }
        if (byteLength > 125) {
          throw new RangeError("The data size must not be greater than 125 bytes");
        }
        const options = {
          [kByteLength]: byteLength,
          fin: true,
          generateMask: this._generateMask,
          mask,
          maskBuffer: this._maskBuffer,
          opcode: 9,
          readOnly,
          rsv1: false
        };
        if (isBlob(data)) {
          if (this._state !== DEFAULT) {
            this.enqueue([this.getBlobData, data, false, options, cb]);
          } else {
            this.getBlobData(data, false, options, cb);
          }
        } else if (this._state !== DEFAULT) {
          this.enqueue([this.dispatch, data, false, options, cb]);
        } else {
          this.sendFrame(_Sender.frame(data, options), cb);
        }
      }
      /**
       * Sends a pong message to the other peer.
       *
       * @param {*} data The message to send
       * @param {Boolean} [mask=false] Specifies whether or not to mask `data`
       * @param {Function} [cb] Callback
       * @public
       */
      pong(data, mask, cb) {
        let byteLength;
        let readOnly;
        if (typeof data === "string") {
          byteLength = Buffer.byteLength(data);
          readOnly = false;
        } else if (isBlob(data)) {
          byteLength = data.size;
          readOnly = false;
        } else {
          data = toBuffer(data);
          byteLength = data.length;
          readOnly = toBuffer.readOnly;
        }
        if (byteLength > 125) {
          throw new RangeError("The data size must not be greater than 125 bytes");
        }
        const options = {
          [kByteLength]: byteLength,
          fin: true,
          generateMask: this._generateMask,
          mask,
          maskBuffer: this._maskBuffer,
          opcode: 10,
          readOnly,
          rsv1: false
        };
        if (isBlob(data)) {
          if (this._state !== DEFAULT) {
            this.enqueue([this.getBlobData, data, false, options, cb]);
          } else {
            this.getBlobData(data, false, options, cb);
          }
        } else if (this._state !== DEFAULT) {
          this.enqueue([this.dispatch, data, false, options, cb]);
        } else {
          this.sendFrame(_Sender.frame(data, options), cb);
        }
      }
      /**
       * Sends a data message to the other peer.
       *
       * @param {*} data The message to send
       * @param {Object} options Options object
       * @param {Boolean} [options.binary=false] Specifies whether `data` is binary
       *     or text
       * @param {Boolean} [options.compress=false] Specifies whether or not to
       *     compress `data`
       * @param {Boolean} [options.fin=false] Specifies whether the fragment is the
       *     last one
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Function} [cb] Callback
       * @public
       */
      send(data, options, cb) {
        const perMessageDeflate = this._extensions[PerMessageDeflate.extensionName];
        let opcode = options.binary ? 2 : 1;
        let rsv1 = options.compress;
        let byteLength;
        let readOnly;
        if (typeof data === "string") {
          byteLength = Buffer.byteLength(data);
          readOnly = false;
        } else if (isBlob(data)) {
          byteLength = data.size;
          readOnly = false;
        } else {
          data = toBuffer(data);
          byteLength = data.length;
          readOnly = toBuffer.readOnly;
        }
        if (this._firstFragment) {
          this._firstFragment = false;
          if (rsv1 && perMessageDeflate && perMessageDeflate.params[perMessageDeflate._isServer ? "server_no_context_takeover" : "client_no_context_takeover"]) {
            rsv1 = byteLength >= perMessageDeflate._threshold;
          }
          this._compress = rsv1;
        } else {
          rsv1 = false;
          opcode = 0;
        }
        if (options.fin) this._firstFragment = true;
        const opts = {
          [kByteLength]: byteLength,
          fin: options.fin,
          generateMask: this._generateMask,
          mask: options.mask,
          maskBuffer: this._maskBuffer,
          opcode,
          readOnly,
          rsv1
        };
        if (isBlob(data)) {
          if (this._state !== DEFAULT) {
            this.enqueue([this.getBlobData, data, this._compress, opts, cb]);
          } else {
            this.getBlobData(data, this._compress, opts, cb);
          }
        } else if (this._state !== DEFAULT) {
          this.enqueue([this.dispatch, data, this._compress, opts, cb]);
        } else {
          this.dispatch(data, this._compress, opts, cb);
        }
      }
      /**
       * Gets the contents of a blob as binary data.
       *
       * @param {Blob} blob The blob
       * @param {Boolean} [compress=false] Specifies whether or not to compress
       *     the data
       * @param {Object} options Options object
       * @param {Boolean} [options.fin=false] Specifies whether or not to set the
       *     FIN bit
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Buffer} [options.maskBuffer] The buffer used to store the masking
       *     key
       * @param {Number} options.opcode The opcode
       * @param {Boolean} [options.readOnly=false] Specifies whether `data` can be
       *     modified
       * @param {Boolean} [options.rsv1=false] Specifies whether or not to set the
       *     RSV1 bit
       * @param {Function} [cb] Callback
       * @private
       */
      getBlobData(blob, compress, options, cb) {
        this._bufferedBytes += options[kByteLength];
        this._state = GET_BLOB_DATA;
        blob.arrayBuffer().then((arrayBuffer) => {
          if (this._socket.destroyed) {
            const err = new Error(
              "The socket was closed while the blob was being read"
            );
            process.nextTick(callCallbacks, this, err, cb);
            return;
          }
          this._bufferedBytes -= options[kByteLength];
          const data = toBuffer(arrayBuffer);
          if (!compress) {
            this._state = DEFAULT;
            this.sendFrame(_Sender.frame(data, options), cb);
            this.dequeue();
          } else {
            this.dispatch(data, compress, options, cb);
          }
        }).catch((err) => {
          process.nextTick(onError, this, err, cb);
        });
      }
      /**
       * Dispatches a message.
       *
       * @param {(Buffer|String)} data The message to send
       * @param {Boolean} [compress=false] Specifies whether or not to compress
       *     `data`
       * @param {Object} options Options object
       * @param {Boolean} [options.fin=false] Specifies whether or not to set the
       *     FIN bit
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Buffer} [options.maskBuffer] The buffer used to store the masking
       *     key
       * @param {Number} options.opcode The opcode
       * @param {Boolean} [options.readOnly=false] Specifies whether `data` can be
       *     modified
       * @param {Boolean} [options.rsv1=false] Specifies whether or not to set the
       *     RSV1 bit
       * @param {Function} [cb] Callback
       * @private
       */
      dispatch(data, compress, options, cb) {
        if (!compress) {
          this.sendFrame(_Sender.frame(data, options), cb);
          return;
        }
        const perMessageDeflate = this._extensions[PerMessageDeflate.extensionName];
        this._bufferedBytes += options[kByteLength];
        this._state = DEFLATING;
        perMessageDeflate.compress(data, options.fin, (_, buf) => {
          if (this._socket.destroyed) {
            const err = new Error(
              "The socket was closed while data was being compressed"
            );
            callCallbacks(this, err, cb);
            return;
          }
          this._bufferedBytes -= options[kByteLength];
          this._state = DEFAULT;
          options.readOnly = false;
          this.sendFrame(_Sender.frame(buf, options), cb);
          this.dequeue();
        });
      }
      /**
       * Executes queued send operations.
       *
       * @private
       */
      dequeue() {
        while (this._state === DEFAULT && this._queue.length) {
          const params = this._queue.shift();
          this._bufferedBytes -= params[3][kByteLength];
          Reflect.apply(params[0], this, params.slice(1));
        }
      }
      /**
       * Enqueues a send operation.
       *
       * @param {Array} params Send operation parameters.
       * @private
       */
      enqueue(params) {
        this._bufferedBytes += params[3][kByteLength];
        this._queue.push(params);
      }
      /**
       * Sends a frame.
       *
       * @param {(Buffer | String)[]} list The frame to send
       * @param {Function} [cb] Callback
       * @private
       */
      sendFrame(list, cb) {
        if (list.length === 2) {
          this._socket.cork();
          this._socket.write(list[0]);
          this._socket.write(list[1], cb);
          this._socket.uncork();
        } else {
          this._socket.write(list[0], cb);
        }
      }
    };
    module2.exports = Sender;
    function callCallbacks(sender, err, cb) {
      if (typeof cb === "function") cb(err);
      for (let i = 0; i < sender._queue.length; i++) {
        const params = sender._queue[i];
        const callback = params[params.length - 1];
        if (typeof callback === "function") callback(err);
      }
    }
    function onError(sender, err, cb) {
      callCallbacks(sender, err, cb);
      sender.onerror(err);
    }
  }
});

// ../../work/node_modules/ws/lib/event-target.js
var require_event_target = __commonJS({
  "../../work/node_modules/ws/lib/event-target.js"(exports2, module2) {
    "use strict";
    var { kForOnEventAttribute, kListener } = require_constants();
    var kCode = /* @__PURE__ */ Symbol("kCode");
    var kData = /* @__PURE__ */ Symbol("kData");
    var kError = /* @__PURE__ */ Symbol("kError");
    var kMessage = /* @__PURE__ */ Symbol("kMessage");
    var kReason = /* @__PURE__ */ Symbol("kReason");
    var kTarget = /* @__PURE__ */ Symbol("kTarget");
    var kType = /* @__PURE__ */ Symbol("kType");
    var kWasClean = /* @__PURE__ */ Symbol("kWasClean");
    var Event = class {
      /**
       * Create a new `Event`.
       *
       * @param {String} type The name of the event
       * @throws {TypeError} If the `type` argument is not specified
       */
      constructor(type) {
        this[kTarget] = null;
        this[kType] = type;
      }
      /**
       * @type {*}
       */
      get target() {
        return this[kTarget];
      }
      /**
       * @type {String}
       */
      get type() {
        return this[kType];
      }
    };
    Object.defineProperty(Event.prototype, "target", { enumerable: true });
    Object.defineProperty(Event.prototype, "type", { enumerable: true });
    var CloseEvent = class extends Event {
      /**
       * Create a new `CloseEvent`.
       *
       * @param {String} type The name of the event
       * @param {Object} [options] A dictionary object that allows for setting
       *     attributes via object members of the same name
       * @param {Number} [options.code=0] The status code explaining why the
       *     connection was closed
       * @param {String} [options.reason=''] A human-readable string explaining why
       *     the connection was closed
       * @param {Boolean} [options.wasClean=false] Indicates whether or not the
       *     connection was cleanly closed
       */
      constructor(type, options = {}) {
        super(type);
        this[kCode] = options.code === void 0 ? 0 : options.code;
        this[kReason] = options.reason === void 0 ? "" : options.reason;
        this[kWasClean] = options.wasClean === void 0 ? false : options.wasClean;
      }
      /**
       * @type {Number}
       */
      get code() {
        return this[kCode];
      }
      /**
       * @type {String}
       */
      get reason() {
        return this[kReason];
      }
      /**
       * @type {Boolean}
       */
      get wasClean() {
        return this[kWasClean];
      }
    };
    Object.defineProperty(CloseEvent.prototype, "code", { enumerable: true });
    Object.defineProperty(CloseEvent.prototype, "reason", { enumerable: true });
    Object.defineProperty(CloseEvent.prototype, "wasClean", { enumerable: true });
    var ErrorEvent = class extends Event {
      /**
       * Create a new `ErrorEvent`.
       *
       * @param {String} type The name of the event
       * @param {Object} [options] A dictionary object that allows for setting
       *     attributes via object members of the same name
       * @param {*} [options.error=null] The error that generated this event
       * @param {String} [options.message=''] The error message
       */
      constructor(type, options = {}) {
        super(type);
        this[kError] = options.error === void 0 ? null : options.error;
        this[kMessage] = options.message === void 0 ? "" : options.message;
      }
      /**
       * @type {*}
       */
      get error() {
        return this[kError];
      }
      /**
       * @type {String}
       */
      get message() {
        return this[kMessage];
      }
    };
    Object.defineProperty(ErrorEvent.prototype, "error", { enumerable: true });
    Object.defineProperty(ErrorEvent.prototype, "message", { enumerable: true });
    var MessageEvent = class extends Event {
      /**
       * Create a new `MessageEvent`.
       *
       * @param {String} type The name of the event
       * @param {Object} [options] A dictionary object that allows for setting
       *     attributes via object members of the same name
       * @param {*} [options.data=null] The message content
       */
      constructor(type, options = {}) {
        super(type);
        this[kData] = options.data === void 0 ? null : options.data;
      }
      /**
       * @type {*}
       */
      get data() {
        return this[kData];
      }
    };
    Object.defineProperty(MessageEvent.prototype, "data", { enumerable: true });
    var EventTarget = {
      /**
       * Register an event listener.
       *
       * @param {String} type A string representing the event type to listen for
       * @param {(Function|Object)} handler The listener to add
       * @param {Object} [options] An options object specifies characteristics about
       *     the event listener
       * @param {Boolean} [options.once=false] A `Boolean` indicating that the
       *     listener should be invoked at most once after being added. If `true`,
       *     the listener would be automatically removed when invoked.
       * @public
       */
      addEventListener(type, handler, options = {}) {
        for (const listener of this.listeners(type)) {
          if (!options[kForOnEventAttribute] && listener[kListener] === handler && !listener[kForOnEventAttribute]) {
            return;
          }
        }
        let wrapper;
        if (type === "message") {
          wrapper = function onMessage(data, isBinary) {
            const event = new MessageEvent("message", {
              data: isBinary ? data : data.toString()
            });
            event[kTarget] = this;
            callListener(handler, this, event);
          };
        } else if (type === "close") {
          wrapper = function onClose(code, message) {
            const event = new CloseEvent("close", {
              code,
              reason: message.toString(),
              wasClean: this._closeFrameReceived && this._closeFrameSent
            });
            event[kTarget] = this;
            callListener(handler, this, event);
          };
        } else if (type === "error") {
          wrapper = function onError(error) {
            const event = new ErrorEvent("error", {
              error,
              message: error.message
            });
            event[kTarget] = this;
            callListener(handler, this, event);
          };
        } else if (type === "open") {
          wrapper = function onOpen() {
            const event = new Event("open");
            event[kTarget] = this;
            callListener(handler, this, event);
          };
        } else {
          return;
        }
        wrapper[kForOnEventAttribute] = !!options[kForOnEventAttribute];
        wrapper[kListener] = handler;
        if (options.once) {
          this.once(type, wrapper);
        } else {
          this.on(type, wrapper);
        }
      },
      /**
       * Remove an event listener.
       *
       * @param {String} type A string representing the event type to remove
       * @param {(Function|Object)} handler The listener to remove
       * @public
       */
      removeEventListener(type, handler) {
        for (const listener of this.listeners(type)) {
          if (listener[kListener] === handler && !listener[kForOnEventAttribute]) {
            this.removeListener(type, listener);
            break;
          }
        }
      }
    };
    module2.exports = {
      CloseEvent,
      ErrorEvent,
      Event,
      EventTarget,
      MessageEvent
    };
    function callListener(listener, thisArg, event) {
      if (typeof listener === "object" && listener.handleEvent) {
        listener.handleEvent.call(listener, event);
      } else {
        listener.call(thisArg, event);
      }
    }
  }
});

// ../../work/node_modules/ws/lib/extension.js
var require_extension = __commonJS({
  "../../work/node_modules/ws/lib/extension.js"(exports2, module2) {
    "use strict";
    var { tokenChars } = require_validation();
    function push(dest, name, elem) {
      if (dest[name] === void 0) dest[name] = [elem];
      else dest[name].push(elem);
    }
    function parse(header) {
      const offers = /* @__PURE__ */ Object.create(null);
      let params = /* @__PURE__ */ Object.create(null);
      let mustUnescape = false;
      let isEscaping = false;
      let inQuotes = false;
      let extensionName;
      let paramName;
      let start = -1;
      let code = -1;
      let end = -1;
      let i = 0;
      for (; i < header.length; i++) {
        code = header.charCodeAt(i);
        if (extensionName === void 0) {
          if (end === -1 && tokenChars[code] === 1) {
            if (start === -1) start = i;
          } else if (i !== 0 && (code === 32 || code === 9)) {
            if (end === -1 && start !== -1) end = i;
          } else if (code === 59 || code === 44) {
            if (start === -1) {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
            if (end === -1) end = i;
            const name = header.slice(start, end);
            if (code === 44) {
              push(offers, name, params);
              params = /* @__PURE__ */ Object.create(null);
            } else {
              extensionName = name;
            }
            start = end = -1;
          } else {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
        } else if (paramName === void 0) {
          if (end === -1 && tokenChars[code] === 1) {
            if (start === -1) start = i;
          } else if (code === 32 || code === 9) {
            if (end === -1 && start !== -1) end = i;
          } else if (code === 59 || code === 44) {
            if (start === -1) {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
            if (end === -1) end = i;
            push(params, header.slice(start, end), true);
            if (code === 44) {
              push(offers, extensionName, params);
              params = /* @__PURE__ */ Object.create(null);
              extensionName = void 0;
            }
            start = end = -1;
          } else if (code === 61 && start !== -1 && end === -1) {
            paramName = header.slice(start, i);
            start = end = -1;
          } else {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
        } else {
          if (isEscaping) {
            if (tokenChars[code] !== 1) {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
            if (start === -1) start = i;
            else if (!mustUnescape) mustUnescape = true;
            isEscaping = false;
          } else if (inQuotes) {
            if (tokenChars[code] === 1) {
              if (start === -1) start = i;
            } else if (code === 34 && start !== -1) {
              inQuotes = false;
              end = i;
            } else if (code === 92) {
              isEscaping = true;
            } else {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
          } else if (code === 34 && header.charCodeAt(i - 1) === 61) {
            inQuotes = true;
          } else if (end === -1 && tokenChars[code] === 1) {
            if (start === -1) start = i;
          } else if (start !== -1 && (code === 32 || code === 9)) {
            if (end === -1) end = i;
          } else if (code === 59 || code === 44) {
            if (start === -1) {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
            if (end === -1) end = i;
            let value = header.slice(start, end);
            if (mustUnescape) {
              value = value.replace(/\\/g, "");
              mustUnescape = false;
            }
            push(params, paramName, value);
            if (code === 44) {
              push(offers, extensionName, params);
              params = /* @__PURE__ */ Object.create(null);
              extensionName = void 0;
            }
            paramName = void 0;
            start = end = -1;
          } else {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
        }
      }
      if (start === -1 || inQuotes || code === 32 || code === 9) {
        throw new SyntaxError("Unexpected end of input");
      }
      if (end === -1) end = i;
      const token = header.slice(start, end);
      if (extensionName === void 0) {
        push(offers, token, params);
      } else {
        if (paramName === void 0) {
          push(params, token, true);
        } else if (mustUnescape) {
          push(params, paramName, token.replace(/\\/g, ""));
        } else {
          push(params, paramName, token);
        }
        push(offers, extensionName, params);
      }
      return offers;
    }
    function format(extensions) {
      return Object.keys(extensions).map((extension) => {
        let configurations = extensions[extension];
        if (!Array.isArray(configurations)) configurations = [configurations];
        return configurations.map((params) => {
          return [extension].concat(
            Object.keys(params).map((k) => {
              let values = params[k];
              if (!Array.isArray(values)) values = [values];
              return values.map((v) => v === true ? k : `${k}=${v}`).join("; ");
            })
          ).join("; ");
        }).join(", ");
      }).join(", ");
    }
    module2.exports = { format, parse };
  }
});

// ../../work/node_modules/ws/lib/websocket.js
var require_websocket = __commonJS({
  "../../work/node_modules/ws/lib/websocket.js"(exports2, module2) {
    "use strict";
    var EventEmitter = require("events");
    var https = require("https");
    var http2 = require("http");
    var net = require("net");
    var querystring = require("querystring");
    var tls = require("tls");
    var { randomBytes, createHash } = require("crypto");
    var { Duplex, Readable } = require("stream");
    var { URL } = require("url");
    var PerMessageDeflate = require_permessage_deflate();
    var Receiver = require_receiver();
    var Sender = require_sender();
    var { isBlob } = require_validation();
    var {
      BINARY_TYPES,
      CLOSE_TIMEOUT,
      EMPTY_BUFFER,
      GUID,
      kForOnEventAttribute,
      kListener,
      kStatusCode,
      kWebSocket,
      NOOP
    } = require_constants();
    var {
      EventTarget: { addEventListener, removeEventListener }
    } = require_event_target();
    var { format, parse } = require_extension();
    var { toBuffer } = require_buffer_util();
    var kAborted = /* @__PURE__ */ Symbol("kAborted");
    var protocolVersions = [8, 13];
    var readyStates = ["CONNECTING", "OPEN", "CLOSING", "CLOSED"];
    var subprotocolRegex = /^[!#$%&'*+\-.0-9A-Z^_`|a-z~]+$/;
    var WebSocket = class _WebSocket extends EventEmitter {
      /**
       * Create a new `WebSocket`.
       *
       * @param {(String|URL)} address The URL to which to connect
       * @param {(String|String[])} [protocols] The subprotocols
       * @param {Object} [options] Connection options
       */
      constructor(address, protocols, options) {
        super();
        this._binaryType = BINARY_TYPES[0];
        this._closeCode = 1006;
        this._closeFrameReceived = false;
        this._closeFrameSent = false;
        this._closeMessage = EMPTY_BUFFER;
        this._closeTimer = null;
        this._errorEmitted = false;
        this._extensions = {};
        this._paused = false;
        this._protocol = "";
        this._readyState = _WebSocket.CONNECTING;
        this._receiver = null;
        this._sender = null;
        this._socket = null;
        if (address !== null) {
          this._bufferedAmount = 0;
          this._isServer = false;
          this._redirects = 0;
          if (protocols === void 0) {
            if (!options || options.protocols === void 0) {
              protocols = [];
            } else if (Array.isArray(options.protocols)) {
              protocols = options.protocols;
            } else {
              protocols = [options.protocols];
            }
          } else if (!Array.isArray(protocols)) {
            if (typeof protocols === "object" && protocols !== null) {
              options = protocols;
              if (options.protocols === void 0) {
                protocols = [];
              } else if (Array.isArray(options.protocols)) {
                protocols = options.protocols;
              } else {
                protocols = [options.protocols];
              }
            } else {
              protocols = [protocols];
            }
          }
          options = initAsClient(this, address, protocols, options);
        } else {
          this._isServer = true;
        }
        if (options.autoPong) {
          this._autoPong = true;
          this._autoPongComplete = () => autoPongComplete(this);
          this._pendingAutoPongs = 0;
          this._maxPendingAutoPongs = options.maxPendingAutoPongs | 0;
        }
        this._closeTimeout = options.closeTimeout;
      }
      /**
       * For historical reasons, the custom "nodebuffer" type is used by the default
       * instead of "blob".
       *
       * @type {String}
       */
      get binaryType() {
        return this._binaryType;
      }
      set binaryType(type) {
        if (!BINARY_TYPES.includes(type)) return;
        this._binaryType = type;
        if (this._receiver) this._receiver._binaryType = type;
      }
      /**
       * @type {Number}
       */
      get bufferedAmount() {
        if (!this._socket) return this._bufferedAmount;
        return this._socket._writableState.length + this._sender._bufferedBytes;
      }
      /**
       * @type {String}
       */
      get extensions() {
        return Object.keys(this._extensions).join();
      }
      /**
       * @type {Boolean}
       */
      get isPaused() {
        return this._paused;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onclose() {
        return null;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onerror() {
        return null;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onopen() {
        return null;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onmessage() {
        return null;
      }
      /**
       * @type {String}
       */
      get protocol() {
        return this._protocol;
      }
      /**
       * @type {Number}
       */
      get readyState() {
        return this._readyState;
      }
      /**
       * @type {String}
       */
      get url() {
        return this._url;
      }
      /**
       * Set up the socket and the internal resources.
       *
       * @param {Duplex} socket The network socket between the server and client
       * @param {Buffer} head The first packet of the upgraded stream
       * @param {Object} options Options object
       * @param {Boolean} [options.allowSynchronousEvents=false] Specifies whether
       *     any of the `'message'`, `'ping'`, and `'pong'` events can be emitted
       *     multiple times in the same tick
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Number} [options.maxBufferedChunks=0] The maximum number of
       *     buffered data chunks
       * @param {Number} [options.maxFragments=0] The maximum number of message
       *     fragments
       * @param {Number} [options.maxPayload=0] The maximum allowed message size
       * @param {Boolean} [options.skipUTF8Validation=false] Specifies whether or
       *     not to skip UTF-8 validation for text and close messages
       * @private
       */
      setSocket(socket, head, options) {
        const receiver = new Receiver({
          allowSynchronousEvents: options.allowSynchronousEvents,
          binaryType: this.binaryType,
          extensions: this._extensions,
          isServer: this._isServer,
          maxBufferedChunks: options.maxBufferedChunks,
          maxFragments: options.maxFragments,
          maxPayload: options.maxPayload,
          skipUTF8Validation: options.skipUTF8Validation
        });
        const sender = new Sender(socket, this._extensions, options.generateMask);
        this._receiver = receiver;
        this._sender = sender;
        this._socket = socket;
        receiver[kWebSocket] = this;
        sender[kWebSocket] = this;
        socket[kWebSocket] = this;
        receiver.on("conclude", receiverOnConclude);
        receiver.on("drain", receiverOnDrain);
        receiver.on("error", receiverOnError);
        receiver.on("message", receiverOnMessage);
        receiver.on("ping", receiverOnPing);
        receiver.on("pong", receiverOnPong);
        sender.onerror = senderOnError;
        if (socket.setTimeout) socket.setTimeout(0);
        if (socket.setNoDelay) socket.setNoDelay();
        if (head.length > 0) socket.unshift(head);
        socket.on("close", socketOnClose);
        socket.on("data", socketOnData);
        socket.on("end", socketOnEnd);
        socket.on("error", socketOnError);
        this._readyState = _WebSocket.OPEN;
        this.emit("open");
      }
      /**
       * Emit the `'close'` event.
       *
       * @private
       */
      emitClose() {
        if (!this._socket) {
          this._readyState = _WebSocket.CLOSED;
          this.emit("close", this._closeCode, this._closeMessage);
          return;
        }
        if (this._extensions[PerMessageDeflate.extensionName]) {
          this._extensions[PerMessageDeflate.extensionName].cleanup();
        }
        this._receiver.removeAllListeners();
        this._readyState = _WebSocket.CLOSED;
        this.emit("close", this._closeCode, this._closeMessage);
      }
      /**
       * Start a closing handshake.
       *
       *          +----------+   +-----------+   +----------+
       *     - - -|ws.close()|-->|close frame|-->|ws.close()|- - -
       *    |     +----------+   +-----------+   +----------+     |
       *          +----------+   +-----------+         |
       * CLOSING  |ws.close()|<--|close frame|<--+-----+       CLOSING
       *          +----------+   +-----------+   |
       *    |           |                        |   +---+        |
       *                +------------------------+-->|fin| - - - -
       *    |         +---+                      |   +---+
       *     - - - - -|fin|<---------------------+
       *              +---+
       *
       * @param {Number} [code] Status code explaining why the connection is closing
       * @param {(String|Buffer)} [data] The reason why the connection is
       *     closing
       * @public
       */
      close(code, data) {
        if (this.readyState === _WebSocket.CLOSED) return;
        if (this.readyState === _WebSocket.CONNECTING) {
          const msg = "WebSocket was closed before the connection was established";
          abortHandshake(this, this._req, msg);
          return;
        }
        if (this.readyState === _WebSocket.CLOSING) {
          if (this._closeFrameSent && (this._closeFrameReceived || this._receiver._writableState.errorEmitted)) {
            this._socket.end();
          }
          return;
        }
        this._sender.close(code, data, !this._isServer, (err) => {
          if (err) return;
          this._closeFrameSent = true;
          if (this._closeFrameReceived || this._receiver._writableState.errorEmitted) {
            this._socket.end();
          }
        });
        this._readyState = _WebSocket.CLOSING;
        setCloseTimer(this);
      }
      /**
       * Pause the socket.
       *
       * @public
       */
      pause() {
        if (this.readyState === _WebSocket.CONNECTING || this.readyState === _WebSocket.CLOSED) {
          return;
        }
        this._paused = true;
        this._socket.pause();
      }
      /**
       * Send a ping.
       *
       * @param {*} [data] The data to send
       * @param {Boolean} [mask] Indicates whether or not to mask `data`
       * @param {Function} [cb] Callback which is executed when the ping is sent
       * @public
       */
      ping(data, mask, cb) {
        if (this.readyState === _WebSocket.CONNECTING) {
          throw new Error("WebSocket is not open: readyState 0 (CONNECTING)");
        }
        if (typeof data === "function") {
          cb = data;
          data = mask = void 0;
        } else if (typeof mask === "function") {
          cb = mask;
          mask = void 0;
        }
        if (typeof data === "number") data = data.toString();
        if (this.readyState !== _WebSocket.OPEN) {
          sendAfterClose(this, data, cb);
          return;
        }
        if (mask === void 0) mask = !this._isServer;
        this._sender.ping(data || EMPTY_BUFFER, mask, cb);
      }
      /**
       * Send a pong.
       *
       * @param {*} [data] The data to send
       * @param {Boolean} [mask] Indicates whether or not to mask `data`
       * @param {Function} [cb] Callback which is executed when the pong is sent
       * @public
       */
      pong(data, mask, cb) {
        if (this.readyState === _WebSocket.CONNECTING) {
          throw new Error("WebSocket is not open: readyState 0 (CONNECTING)");
        }
        if (typeof data === "function") {
          cb = data;
          data = mask = void 0;
        } else if (typeof mask === "function") {
          cb = mask;
          mask = void 0;
        }
        if (typeof data === "number") data = data.toString();
        if (this.readyState !== _WebSocket.OPEN) {
          sendAfterClose(this, data, cb);
          return;
        }
        if (mask === void 0) mask = !this._isServer;
        this._sender.pong(data || EMPTY_BUFFER, mask, cb);
      }
      /**
       * Resume the socket.
       *
       * @public
       */
      resume() {
        if (this.readyState === _WebSocket.CONNECTING || this.readyState === _WebSocket.CLOSED) {
          return;
        }
        this._paused = false;
        if (!this._receiver._writableState.needDrain) this._socket.resume();
      }
      /**
       * Send a data message.
       *
       * @param {*} data The message to send
       * @param {Object} [options] Options object
       * @param {Boolean} [options.binary] Specifies whether `data` is binary or
       *     text
       * @param {Boolean} [options.compress] Specifies whether or not to compress
       *     `data`
       * @param {Boolean} [options.fin=true] Specifies whether the fragment is the
       *     last one
       * @param {Boolean} [options.mask] Specifies whether or not to mask `data`
       * @param {Function} [cb] Callback which is executed when data is written out
       * @public
       */
      send(data, options, cb) {
        if (this.readyState === _WebSocket.CONNECTING) {
          throw new Error("WebSocket is not open: readyState 0 (CONNECTING)");
        }
        if (typeof options === "function") {
          cb = options;
          options = {};
        }
        if (typeof data === "number") data = data.toString();
        if (this.readyState !== _WebSocket.OPEN) {
          sendAfterClose(this, data, cb);
          return;
        }
        const opts = {
          binary: typeof data !== "string",
          mask: !this._isServer,
          compress: true,
          fin: true,
          ...options
        };
        if (!this._extensions[PerMessageDeflate.extensionName]) {
          opts.compress = false;
        }
        this._sender.send(data || EMPTY_BUFFER, opts, cb);
      }
      /**
       * Forcibly close the connection.
       *
       * @public
       */
      terminate() {
        if (this.readyState === _WebSocket.CLOSED) return;
        if (this.readyState === _WebSocket.CONNECTING) {
          const msg = "WebSocket was closed before the connection was established";
          abortHandshake(this, this._req, msg);
          return;
        }
        if (this._socket) {
          this._readyState = _WebSocket.CLOSING;
          this._socket.destroy();
        }
      }
    };
    Object.defineProperty(WebSocket, "CONNECTING", {
      enumerable: true,
      value: readyStates.indexOf("CONNECTING")
    });
    Object.defineProperty(WebSocket.prototype, "CONNECTING", {
      enumerable: true,
      value: readyStates.indexOf("CONNECTING")
    });
    Object.defineProperty(WebSocket, "OPEN", {
      enumerable: true,
      value: readyStates.indexOf("OPEN")
    });
    Object.defineProperty(WebSocket.prototype, "OPEN", {
      enumerable: true,
      value: readyStates.indexOf("OPEN")
    });
    Object.defineProperty(WebSocket, "CLOSING", {
      enumerable: true,
      value: readyStates.indexOf("CLOSING")
    });
    Object.defineProperty(WebSocket.prototype, "CLOSING", {
      enumerable: true,
      value: readyStates.indexOf("CLOSING")
    });
    Object.defineProperty(WebSocket, "CLOSED", {
      enumerable: true,
      value: readyStates.indexOf("CLOSED")
    });
    Object.defineProperty(WebSocket.prototype, "CLOSED", {
      enumerable: true,
      value: readyStates.indexOf("CLOSED")
    });
    [
      "binaryType",
      "bufferedAmount",
      "extensions",
      "isPaused",
      "protocol",
      "readyState",
      "url"
    ].forEach((property) => {
      Object.defineProperty(WebSocket.prototype, property, { enumerable: true });
    });
    ["open", "error", "close", "message"].forEach((method) => {
      Object.defineProperty(WebSocket.prototype, `on${method}`, {
        enumerable: true,
        get() {
          for (const listener of this.listeners(method)) {
            if (listener[kForOnEventAttribute]) return listener[kListener];
          }
          return null;
        },
        set(handler) {
          for (const listener of this.listeners(method)) {
            if (listener[kForOnEventAttribute]) {
              this.removeListener(method, listener);
              break;
            }
          }
          if (typeof handler !== "function") return;
          this.addEventListener(method, handler, {
            [kForOnEventAttribute]: true
          });
        }
      });
    });
    WebSocket.prototype.addEventListener = addEventListener;
    WebSocket.prototype.removeEventListener = removeEventListener;
    module2.exports = WebSocket;
    function initAsClient(websocket, address, protocols, options) {
      const opts = {
        allowSynchronousEvents: true,
        autoPong: true,
        closeTimeout: CLOSE_TIMEOUT,
        protocolVersion: protocolVersions[1],
        maxBufferedChunks: 256 * 1024,
        maxFragments: 16 * 1024,
        maxPayload: 100 * 1024 * 1024,
        maxPendingAutoPongs: 60,
        skipUTF8Validation: false,
        perMessageDeflate: true,
        followRedirects: false,
        maxRedirects: 10,
        ...options,
        socketPath: void 0,
        hostname: void 0,
        protocol: void 0,
        protocols: void 0,
        timeout: void 0,
        method: "GET",
        host: void 0,
        path: void 0,
        port: void 0
      };
      if (!protocolVersions.includes(opts.protocolVersion)) {
        throw new RangeError(
          `Unsupported protocol version: ${opts.protocolVersion} (supported versions: ${protocolVersions.join(", ")})`
        );
      }
      let parsedUrl;
      if (address instanceof URL) {
        parsedUrl = address;
      } else {
        try {
          parsedUrl = new URL(address);
        } catch {
          throw new SyntaxError(`Invalid URL: ${address}`);
        }
      }
      if (parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:") {
        parsedUrl = new URL(parsedUrl);
        parsedUrl.protocol = parsedUrl.protocol === "http:" ? "ws:" : "wss:";
      }
      websocket._url = parsedUrl.href;
      const isSecure = parsedUrl.protocol === "wss:";
      const isIpcUrl = parsedUrl.protocol === "ws+unix:";
      let invalidUrlMessage;
      if (parsedUrl.protocol !== "ws:" && !isSecure && !isIpcUrl) {
        invalidUrlMessage = `The URL's protocol must be one of "ws:", "wss:", "http:", "https:", or "ws+unix:"`;
      } else if (isIpcUrl && !parsedUrl.pathname) {
        invalidUrlMessage = "The URL's pathname is empty";
      } else if (parsedUrl.hash) {
        invalidUrlMessage = "The URL contains a fragment identifier";
      }
      if (invalidUrlMessage) {
        const err = new SyntaxError(invalidUrlMessage);
        if (websocket._redirects === 0) {
          throw err;
        } else {
          emitErrorAndClose(websocket, err);
          return;
        }
      }
      const defaultPort = isSecure ? 443 : 80;
      const key = randomBytes(16).toString("base64");
      const request = isSecure ? https.request : http2.request;
      const protocolSet = /* @__PURE__ */ new Set();
      let perMessageDeflate;
      opts.createConnection = opts.createConnection || (isSecure ? tlsConnect : netConnect);
      opts.defaultPort = opts.defaultPort || defaultPort;
      opts.port = parsedUrl.port || defaultPort;
      opts.host = parsedUrl.hostname.startsWith("[") ? parsedUrl.hostname.slice(1, -1) : parsedUrl.hostname;
      opts.headers = {
        ...opts.headers,
        "Sec-WebSocket-Version": opts.protocolVersion,
        "Sec-WebSocket-Key": key,
        Connection: "Upgrade",
        Upgrade: "websocket"
      };
      opts.path = parsedUrl.pathname + parsedUrl.search;
      opts.timeout = opts.handshakeTimeout;
      if (opts.perMessageDeflate) {
        perMessageDeflate = new PerMessageDeflate({
          ...opts.perMessageDeflate,
          isServer: false,
          maxPayload: opts.maxPayload
        });
        opts.headers["Sec-WebSocket-Extensions"] = format({
          [PerMessageDeflate.extensionName]: perMessageDeflate.offer()
        });
      }
      if (protocols.length) {
        for (const protocol of protocols) {
          if (typeof protocol !== "string" || !subprotocolRegex.test(protocol) || protocolSet.has(protocol)) {
            throw new SyntaxError(
              "An invalid or duplicated subprotocol was specified"
            );
          }
          protocolSet.add(protocol);
        }
        opts.headers["Sec-WebSocket-Protocol"] = protocols.join(",");
      }
      if (opts.origin) {
        if (opts.protocolVersion < 13) {
          opts.headers["Sec-WebSocket-Origin"] = opts.origin;
        } else {
          opts.headers.Origin = opts.origin;
        }
      }
      if (parsedUrl.username || parsedUrl.password) {
        const username = querystring.unescape(parsedUrl.username);
        const password = querystring.unescape(parsedUrl.password);
        opts.auth = `${username}:${password}`;
      }
      if (isIpcUrl) {
        const i = opts.path.indexOf(":");
        if (i === -1) {
          opts.socketPath = opts.path;
          opts.path = "";
        } else {
          opts.socketPath = opts.path.slice(0, i);
          opts.path = opts.path.slice(i + 1);
        }
      }
      let req;
      if (opts.followRedirects) {
        if (websocket._redirects === 0) {
          websocket._originalIpc = isIpcUrl;
          websocket._originalSecure = isSecure;
          websocket._originalHostOrSocketPath = isIpcUrl ? opts.socketPath : parsedUrl.host;
          const headers = options && options.headers;
          options = { ...options, headers: {} };
          if (headers) {
            for (const [key2, value] of Object.entries(headers)) {
              options.headers[key2.toLowerCase()] = value;
            }
          }
        } else if (websocket.listenerCount("redirect") === 0) {
          const isSameHost = isIpcUrl ? websocket._originalIpc ? opts.socketPath === websocket._originalHostOrSocketPath : false : websocket._originalIpc ? false : parsedUrl.host === websocket._originalHostOrSocketPath;
          if (!isSameHost || websocket._originalSecure && !isSecure) {
            delete opts.headers.authorization;
            delete opts.headers.cookie;
            if (!isSameHost) delete opts.headers.host;
            opts.auth = void 0;
          }
        }
        if (opts.auth && !options.headers.authorization) {
          options.headers.authorization = "Basic " + Buffer.from(opts.auth).toString("base64");
        }
        try {
          req = websocket._req = request(opts);
        } catch (err) {
          if (websocket._redirects === 0) throw err;
          emitErrorAndClose(websocket, err);
          return;
        }
        if (websocket._redirects) {
          websocket.emit("redirect", websocket.url, req);
        }
      } else {
        req = websocket._req = request(opts);
      }
      if (opts.timeout) {
        req.on("timeout", () => {
          abortHandshake(websocket, req, "Opening handshake has timed out");
        });
      }
      req.on("error", (err) => {
        if (req === null || req[kAborted]) return;
        req = websocket._req = null;
        emitErrorAndClose(websocket, err);
      });
      req.on("information", (info) => {
        if (req[kAborted]) return;
        abortHandshake(
          websocket,
          req,
          `Unexpected server response: ${info.statusCode}`
        );
      });
      req.on("response", (res) => {
        if (req[kAborted]) return;
        const location = res.headers.location;
        const statusCode = res.statusCode;
        if (location && opts.followRedirects && statusCode >= 300 && statusCode < 400) {
          if (++websocket._redirects > opts.maxRedirects) {
            abortHandshake(websocket, req, "Maximum redirects exceeded");
            return;
          }
          req.abort();
          let addr;
          try {
            addr = new URL(location, address);
          } catch (e) {
            const err = new SyntaxError(`Invalid URL: ${location}`);
            emitErrorAndClose(websocket, err);
            return;
          }
          initAsClient(websocket, addr, protocols, options);
        } else if (!websocket.emit("unexpected-response", req, res)) {
          abortHandshake(
            websocket,
            req,
            `Unexpected server response: ${res.statusCode}`
          );
        }
      });
      req.on("upgrade", (res, socket, head) => {
        if (req[kAborted]) return;
        websocket.emit("upgrade", res);
        if (websocket.readyState !== WebSocket.CONNECTING) return;
        req = websocket._req = null;
        const upgrade = res.headers.upgrade;
        if (upgrade === void 0 || upgrade.toLowerCase() !== "websocket") {
          abortHandshake(websocket, socket, "Invalid Upgrade header");
          return;
        }
        const digest = createHash("sha1").update(key + GUID).digest("base64");
        if (res.headers["sec-websocket-accept"] !== digest) {
          abortHandshake(websocket, socket, "Invalid Sec-WebSocket-Accept header");
          return;
        }
        const serverProt = res.headers["sec-websocket-protocol"];
        let protError;
        if (serverProt !== void 0) {
          if (!protocolSet.size) {
            protError = "Server sent a subprotocol but none was requested";
          } else if (!protocolSet.has(serverProt)) {
            protError = "Server sent an invalid subprotocol";
          }
        } else if (protocolSet.size) {
          protError = "Server sent no subprotocol";
        }
        if (protError) {
          abortHandshake(websocket, socket, protError);
          return;
        }
        if (serverProt) websocket._protocol = serverProt;
        const secWebSocketExtensions = res.headers["sec-websocket-extensions"];
        if (secWebSocketExtensions !== void 0) {
          if (!perMessageDeflate) {
            const message = "Server sent a Sec-WebSocket-Extensions header but no extension was requested";
            abortHandshake(websocket, socket, message);
            return;
          }
          let extensions;
          try {
            extensions = parse(secWebSocketExtensions);
          } catch (err) {
            const message = "Invalid Sec-WebSocket-Extensions header";
            abortHandshake(websocket, socket, message);
            return;
          }
          const extensionNames = Object.keys(extensions);
          if (extensionNames.length !== 1 || extensionNames[0] !== PerMessageDeflate.extensionName) {
            const message = "Server indicated an extension that was not requested";
            abortHandshake(websocket, socket, message);
            return;
          }
          try {
            perMessageDeflate.accept(extensions[PerMessageDeflate.extensionName]);
          } catch (err) {
            const message = "Invalid Sec-WebSocket-Extensions header";
            abortHandshake(websocket, socket, message);
            return;
          }
          websocket._extensions[PerMessageDeflate.extensionName] = perMessageDeflate;
        }
        websocket.setSocket(socket, head, {
          allowSynchronousEvents: opts.allowSynchronousEvents,
          generateMask: opts.generateMask,
          maxBufferedChunks: opts.maxBufferedChunks,
          maxFragments: opts.maxFragments,
          maxPayload: opts.maxPayload,
          skipUTF8Validation: opts.skipUTF8Validation
        });
      });
      if (opts.finishRequest) {
        opts.finishRequest(req, websocket);
      } else {
        req.end();
      }
      return opts;
    }
    function emitErrorAndClose(websocket, err) {
      websocket._readyState = WebSocket.CLOSING;
      websocket._errorEmitted = true;
      websocket.emit("error", err);
      websocket.emitClose();
    }
    function netConnect(options) {
      options.path = options.socketPath;
      return net.connect(options);
    }
    function tlsConnect(options) {
      options.path = void 0;
      if (!options.servername && options.servername !== "") {
        options.servername = net.isIP(options.host) ? "" : options.host;
      }
      return tls.connect(options);
    }
    function abortHandshake(websocket, stream, message) {
      websocket._readyState = WebSocket.CLOSING;
      const err = new Error(message);
      Error.captureStackTrace(err, abortHandshake);
      if (stream.setHeader) {
        stream[kAborted] = true;
        stream.abort();
        if (stream.socket && !stream.socket.destroyed) {
          stream.socket.destroy();
        }
        process.nextTick(emitErrorAndClose, websocket, err);
      } else {
        stream.destroy(err);
        stream.once("error", websocket.emit.bind(websocket, "error"));
        stream.once("close", websocket.emitClose.bind(websocket));
      }
    }
    function sendAfterClose(websocket, data, cb) {
      if (data) {
        const length = isBlob(data) ? data.size : toBuffer(data).length;
        if (websocket._socket) websocket._sender._bufferedBytes += length;
        else websocket._bufferedAmount += length;
      }
      if (cb) {
        const err = new Error(
          `WebSocket is not open: readyState ${websocket.readyState} (${readyStates[websocket.readyState]})`
        );
        process.nextTick(cb, err);
      }
    }
    function receiverOnConclude(code, reason) {
      const websocket = this[kWebSocket];
      websocket._closeFrameReceived = true;
      websocket._closeCode = code;
      if (reason.length === 0) {
        websocket._closeMessage = EMPTY_BUFFER;
      } else {
        websocket._closeMessage = Buffer.allocUnsafeSlow(reason.length);
        websocket._closeMessage.set(reason);
      }
      if (websocket._socket[kWebSocket] === void 0) return;
      websocket._socket.removeListener("data", socketOnData);
      process.nextTick(resume, websocket._socket);
      if (code === 1005) websocket.close();
      else websocket.close(code, reason);
    }
    function receiverOnDrain() {
      const websocket = this[kWebSocket];
      if (!websocket.isPaused) websocket._socket.resume();
    }
    function receiverOnError(err) {
      const websocket = this[kWebSocket];
      if (websocket._socket[kWebSocket] !== void 0) {
        websocket._socket.removeListener("data", socketOnData);
        process.nextTick(resume, websocket._socket);
        websocket.close(err[kStatusCode]);
      }
      if (!websocket._errorEmitted) {
        websocket._errorEmitted = true;
        websocket.emit("error", err);
      }
    }
    function receiverOnFinish() {
      this[kWebSocket].emitClose();
    }
    function receiverOnMessage(data, isBinary) {
      this[kWebSocket].emit("message", data, isBinary);
    }
    function receiverOnPing(data) {
      const websocket = this[kWebSocket];
      if (websocket._autoPong && websocket.readyState === WebSocket.OPEN) {
        if (websocket._maxPendingAutoPongs > 0 && websocket._pendingAutoPongs >= websocket._maxPendingAutoPongs) {
          websocket.terminate();
        } else {
          websocket._pendingAutoPongs++;
          websocket.pong(data, !this._isServer, websocket._autoPongComplete);
        }
      }
      websocket.emit("ping", data);
    }
    function autoPongComplete(websocket) {
      websocket._pendingAutoPongs--;
    }
    function receiverOnPong(data) {
      this[kWebSocket].emit("pong", data);
    }
    function resume(stream) {
      stream.resume();
    }
    function senderOnError(err) {
      const websocket = this[kWebSocket];
      if (websocket.readyState === WebSocket.CLOSED) return;
      if (websocket.readyState === WebSocket.OPEN) {
        websocket._readyState = WebSocket.CLOSING;
        setCloseTimer(websocket);
      }
      this._socket.end();
      if (!websocket._errorEmitted) {
        websocket._errorEmitted = true;
        websocket.emit("error", err);
      }
    }
    function setCloseTimer(websocket) {
      websocket._closeTimer = setTimeout(
        websocket._socket.destroy.bind(websocket._socket),
        websocket._closeTimeout
      );
    }
    function socketOnClose() {
      const websocket = this[kWebSocket];
      this.removeListener("close", socketOnClose);
      this.removeListener("data", socketOnData);
      this.removeListener("end", socketOnEnd);
      websocket._readyState = WebSocket.CLOSING;
      if (!this._readableState.endEmitted && !websocket._closeFrameReceived && !websocket._receiver._writableState.errorEmitted && this._readableState.length !== 0) {
        const chunk = this.read(this._readableState.length);
        websocket._receiver.write(chunk);
      }
      websocket._receiver.end();
      this[kWebSocket] = void 0;
      clearTimeout(websocket._closeTimer);
      if (websocket._receiver._writableState.finished || websocket._receiver._writableState.errorEmitted) {
        websocket.emitClose();
      } else {
        websocket._receiver.on("error", receiverOnFinish);
        websocket._receiver.on("finish", receiverOnFinish);
      }
    }
    function socketOnData(chunk) {
      if (!this[kWebSocket]._receiver.write(chunk)) {
        this.pause();
      }
    }
    function socketOnEnd() {
      const websocket = this[kWebSocket];
      websocket._readyState = WebSocket.CLOSING;
      websocket._receiver.end();
      this.end();
    }
    function socketOnError() {
      const websocket = this[kWebSocket];
      this.removeListener("error", socketOnError);
      this.on("error", NOOP);
      if (websocket) {
        websocket._readyState = WebSocket.CLOSING;
        this.destroy();
      }
    }
  }
});

// ../../work/node_modules/ws/lib/stream.js
var require_stream = __commonJS({
  "../../work/node_modules/ws/lib/stream.js"(exports2, module2) {
    "use strict";
    var WebSocket = require_websocket();
    var { Duplex } = require("stream");
    function emitClose(stream) {
      stream.emit("close");
    }
    function duplexOnEnd() {
      if (!this.destroyed && this._writableState.finished) {
        this.destroy();
      }
    }
    function duplexOnError(err) {
      this.removeListener("error", duplexOnError);
      this.destroy();
      if (this.listenerCount("error") === 0) {
        this.emit("error", err);
      }
    }
    function createWebSocketStream(ws, options) {
      let terminateOnDestroy = true;
      const duplex = new Duplex({
        ...options,
        autoDestroy: false,
        emitClose: false,
        objectMode: false,
        writableObjectMode: false
      });
      ws.on("message", function message(msg, isBinary) {
        const data = !isBinary && duplex._readableState.objectMode ? msg.toString() : msg;
        if (!duplex.push(data)) ws.pause();
      });
      ws.once("error", function error(err) {
        if (duplex.destroyed) return;
        terminateOnDestroy = false;
        duplex.destroy(err);
      });
      ws.once("close", function close() {
        if (duplex.destroyed) return;
        duplex.push(null);
      });
      duplex._destroy = function(err, callback) {
        if (ws.readyState === ws.CLOSED) {
          callback(err);
          process.nextTick(emitClose, duplex);
          return;
        }
        let called = false;
        ws.once("error", function error(err2) {
          called = true;
          callback(err2);
        });
        ws.once("close", function close() {
          if (!called) callback(err);
          process.nextTick(emitClose, duplex);
        });
        if (terminateOnDestroy) ws.terminate();
      };
      duplex._final = function(callback) {
        if (ws.readyState === ws.CONNECTING) {
          ws.once("open", function open2() {
            duplex._final(callback);
          });
          return;
        }
        if (ws._socket === null) return;
        if (ws._socket._writableState.finished) {
          callback();
          if (duplex._readableState.endEmitted) duplex.destroy();
        } else {
          ws._socket.once("finish", function finish() {
            callback();
          });
          ws.close();
        }
      };
      duplex._read = function() {
        if (ws.isPaused) ws.resume();
      };
      duplex._write = function(chunk, encoding, callback) {
        if (ws.readyState === ws.CONNECTING) {
          ws.once("open", function open2() {
            duplex._write(chunk, encoding, callback);
          });
          return;
        }
        ws.send(chunk, callback);
      };
      duplex.on("end", duplexOnEnd);
      duplex.on("error", duplexOnError);
      return duplex;
    }
    module2.exports = createWebSocketStream;
  }
});

// ../../work/node_modules/ws/lib/subprotocol.js
var require_subprotocol = __commonJS({
  "../../work/node_modules/ws/lib/subprotocol.js"(exports2, module2) {
    "use strict";
    var { tokenChars } = require_validation();
    function parse(header) {
      const protocols = /* @__PURE__ */ new Set();
      let start = -1;
      let end = -1;
      let i = 0;
      for (i; i < header.length; i++) {
        const code = header.charCodeAt(i);
        if (end === -1 && tokenChars[code] === 1) {
          if (start === -1) start = i;
        } else if (i !== 0 && (code === 32 || code === 9)) {
          if (end === -1 && start !== -1) end = i;
        } else if (code === 44) {
          if (start === -1) {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
          if (end === -1) end = i;
          const protocol2 = header.slice(start, end);
          if (protocols.has(protocol2)) {
            throw new SyntaxError(`The "${protocol2}" subprotocol is duplicated`);
          }
          protocols.add(protocol2);
          start = end = -1;
        } else {
          throw new SyntaxError(`Unexpected character at index ${i}`);
        }
      }
      if (start === -1 || end !== -1) {
        throw new SyntaxError("Unexpected end of input");
      }
      const protocol = header.slice(start, i);
      if (protocols.has(protocol)) {
        throw new SyntaxError(`The "${protocol}" subprotocol is duplicated`);
      }
      protocols.add(protocol);
      return protocols;
    }
    module2.exports = { parse };
  }
});

// ../../work/node_modules/ws/lib/websocket-server.js
var require_websocket_server = __commonJS({
  "../../work/node_modules/ws/lib/websocket-server.js"(exports2, module2) {
    "use strict";
    var EventEmitter = require("events");
    var http2 = require("http");
    var { Duplex } = require("stream");
    var { createHash } = require("crypto");
    var extension = require_extension();
    var PerMessageDeflate = require_permessage_deflate();
    var subprotocol = require_subprotocol();
    var WebSocket = require_websocket();
    var { CLOSE_TIMEOUT, GUID, kWebSocket } = require_constants();
    var keyRegex = /^[+/0-9A-Za-z]{22}==$/;
    var RUNNING = 0;
    var CLOSING = 1;
    var CLOSED = 2;
    var WebSocketServer2 = class extends EventEmitter {
      /**
       * Create a `WebSocketServer` instance.
       *
       * @param {Object} options Configuration options
       * @param {Boolean} [options.allowSynchronousEvents=true] Specifies whether
       *     any of the `'message'`, `'ping'`, and `'pong'` events can be emitted
       *     multiple times in the same tick
       * @param {Boolean} [options.autoPong=true] Specifies whether or not to
       *     automatically send a pong in response to a ping
       * @param {Number} [options.backlog=511] The maximum length of the queue of
       *     pending connections
       * @param {Boolean} [options.clientTracking=true] Specifies whether or not to
       *     track clients
       * @param {Number} [options.closeTimeout=30000] Duration in milliseconds to
       *     wait for the closing handshake to finish after `websocket.close()` is
       *     called
       * @param {Function} [options.handleProtocols] A hook to handle protocols
       * @param {String} [options.host] The hostname where to bind the server
       * @param {Number} [options.maxBufferedChunks=262144] The maximum number of
       *     buffered data chunks
       * @param {Number} [options.maxFragments=16384] The maximum number of message
       *     fragments
       * @param {Number} [options.maxPayload=104857600] The maximum allowed message
       *     size
       * @param {Number} [options.maxPendingAutoPongs=60] The maximum number of
       *     pending automatic pongs
       * @param {Boolean} [options.noServer=false] Enable no server mode
       * @param {String} [options.path] Accept only connections matching this path
       * @param {(Boolean|Object)} [options.perMessageDeflate=false] Enable/disable
       *     permessage-deflate
       * @param {Number} [options.port] The port where to bind the server
       * @param {(http.Server|https.Server)} [options.server] A pre-created HTTP/S
       *     server to use
       * @param {Boolean} [options.skipUTF8Validation=false] Specifies whether or
       *     not to skip UTF-8 validation for text and close messages
       * @param {Function} [options.verifyClient] A hook to reject connections
       * @param {Function} [options.WebSocket=WebSocket] Specifies the `WebSocket`
       *     class to use. It must be the `WebSocket` class or class that extends it
       * @param {Function} [callback] A listener for the `listening` event
       */
      constructor(options, callback) {
        super();
        options = {
          allowSynchronousEvents: true,
          autoPong: true,
          maxBufferedChunks: 256 * 1024,
          maxFragments: 16 * 1024,
          maxPayload: 100 * 1024 * 1024,
          maxPendingAutoPongs: 60,
          skipUTF8Validation: false,
          perMessageDeflate: false,
          handleProtocols: null,
          clientTracking: true,
          closeTimeout: CLOSE_TIMEOUT,
          verifyClient: null,
          noServer: false,
          backlog: null,
          // use default (511 as implemented in net.js)
          server: null,
          host: null,
          path: null,
          port: null,
          WebSocket,
          ...options
        };
        if (options.port == null && !options.server && !options.noServer || options.port != null && (options.server || options.noServer) || options.server && options.noServer) {
          throw new TypeError(
            'One and only one of the "port", "server", or "noServer" options must be specified'
          );
        }
        if (options.port != null) {
          this._server = http2.createServer((req, res) => {
            const body = http2.STATUS_CODES[426];
            res.writeHead(426, {
              Connection: "Upgrade",
              "Content-Length": body.length,
              "Content-Type": "text/plain",
              Upgrade: "websocket"
            });
            res.end(body);
          });
          this._server.listen(
            options.port,
            options.host,
            options.backlog,
            callback
          );
        } else if (options.server) {
          this._server = options.server;
        }
        if (this._server) {
          const emitConnection = this.emit.bind(this, "connection");
          this._removeListeners = addListeners(this._server, {
            listening: this.emit.bind(this, "listening"),
            error: this.emit.bind(this, "error"),
            upgrade: (req, socket, head) => {
              this.handleUpgrade(req, socket, head, emitConnection);
            }
          });
        }
        if (options.perMessageDeflate === true) options.perMessageDeflate = {};
        if (options.clientTracking) {
          this.clients = /* @__PURE__ */ new Set();
          this._shouldEmitClose = false;
        }
        this.options = options;
        this._state = RUNNING;
      }
      /**
       * Returns the bound address, the address family name, and port of the server
       * as reported by the operating system if listening on an IP socket.
       * If the server is listening on a pipe or UNIX domain socket, the name is
       * returned as a string.
       *
       * @return {(Object|String|null)} The address of the server
       * @public
       */
      address() {
        if (this.options.noServer) {
          throw new Error('The server is operating in "noServer" mode');
        }
        if (!this._server) return null;
        return this._server.address();
      }
      /**
       * Stop the server from accepting new connections and emit the `'close'` event
       * when all existing connections are closed.
       *
       * @param {Function} [cb] A one-time listener for the `'close'` event
       * @public
       */
      close(cb) {
        if (this._state === CLOSED) {
          if (cb) {
            this.once("close", () => {
              cb(new Error("The server is not running"));
            });
          }
          process.nextTick(emitClose, this);
          return;
        }
        if (cb) this.once("close", cb);
        if (this._state === CLOSING) return;
        this._state = CLOSING;
        if (this.options.noServer || this.options.server) {
          if (this._server) {
            this._removeListeners();
            this._removeListeners = this._server = null;
          }
          if (this.clients) {
            if (!this.clients.size) {
              process.nextTick(emitClose, this);
            } else {
              this._shouldEmitClose = true;
            }
          } else {
            process.nextTick(emitClose, this);
          }
        } else {
          const server2 = this._server;
          this._removeListeners();
          this._removeListeners = this._server = null;
          server2.close(() => {
            emitClose(this);
          });
        }
      }
      /**
       * See if a given request should be handled by this server instance.
       *
       * @param {http.IncomingMessage} req Request object to inspect
       * @return {Boolean} `true` if the request is valid, else `false`
       * @public
       */
      shouldHandle(req) {
        if (this.options.path) {
          const index = req.url.indexOf("?");
          const pathname = index !== -1 ? req.url.slice(0, index) : req.url;
          if (pathname !== this.options.path) return false;
        }
        return true;
      }
      /**
       * Handle a HTTP Upgrade request.
       *
       * @param {http.IncomingMessage} req The request object
       * @param {Duplex} socket The network socket between the server and client
       * @param {Buffer} head The first packet of the upgraded stream
       * @param {Function} cb Callback
       * @public
       */
      handleUpgrade(req, socket, head, cb) {
        socket.on("error", socketOnError);
        const key = req.headers["sec-websocket-key"];
        const upgrade = req.headers.upgrade;
        const version = req.headers["sec-websocket-version"];
        if (req.method !== "GET") {
          const message = "Invalid HTTP method";
          abortHandshakeOrEmitwsClientError(this, req, socket, 405, message, {
            Allow: "GET"
          });
          return;
        }
        if (upgrade === void 0 || upgrade.toLowerCase() !== "websocket") {
          const message = "Invalid Upgrade header";
          abortHandshakeOrEmitwsClientError(this, req, socket, 400, message);
          return;
        }
        if (key === void 0 || !keyRegex.test(key)) {
          const message = "Missing or invalid Sec-WebSocket-Key header";
          abortHandshakeOrEmitwsClientError(this, req, socket, 400, message);
          return;
        }
        if (version !== "13" && version !== "8") {
          const message = "Missing or invalid Sec-WebSocket-Version header";
          abortHandshakeOrEmitwsClientError(this, req, socket, 400, message, {
            "Sec-WebSocket-Version": "13, 8"
          });
          return;
        }
        if (!this.shouldHandle(req)) {
          abortHandshake(socket, 400);
          return;
        }
        const secWebSocketProtocol = req.headers["sec-websocket-protocol"];
        let protocols = /* @__PURE__ */ new Set();
        if (secWebSocketProtocol !== void 0) {
          try {
            protocols = subprotocol.parse(secWebSocketProtocol);
          } catch (err) {
            const message = "Invalid Sec-WebSocket-Protocol header";
            abortHandshakeOrEmitwsClientError(this, req, socket, 400, message);
            return;
          }
        }
        const secWebSocketExtensions = req.headers["sec-websocket-extensions"];
        const extensions = {};
        if (this.options.perMessageDeflate && secWebSocketExtensions !== void 0) {
          const perMessageDeflate = new PerMessageDeflate({
            ...this.options.perMessageDeflate,
            isServer: true,
            maxPayload: this.options.maxPayload
          });
          try {
            const offers = extension.parse(secWebSocketExtensions);
            if (offers[PerMessageDeflate.extensionName]) {
              perMessageDeflate.accept(offers[PerMessageDeflate.extensionName]);
              extensions[PerMessageDeflate.extensionName] = perMessageDeflate;
            }
          } catch (err) {
            const message = "Invalid or unacceptable Sec-WebSocket-Extensions header";
            abortHandshakeOrEmitwsClientError(this, req, socket, 400, message);
            return;
          }
        }
        if (this.options.verifyClient) {
          const info = {
            origin: req.headers[`${version === "8" ? "sec-websocket-origin" : "origin"}`],
            secure: !!(req.socket.authorized || req.socket.encrypted),
            req
          };
          if (this.options.verifyClient.length === 2) {
            this.options.verifyClient(info, (verified, code, message, headers) => {
              if (!verified) {
                return abortHandshake(socket, code || 401, message, headers);
              }
              this.completeUpgrade(
                extensions,
                key,
                protocols,
                req,
                socket,
                head,
                cb
              );
            });
            return;
          }
          if (!this.options.verifyClient(info)) return abortHandshake(socket, 401);
        }
        this.completeUpgrade(extensions, key, protocols, req, socket, head, cb);
      }
      /**
       * Upgrade the connection to WebSocket.
       *
       * @param {Object} extensions The accepted extensions
       * @param {String} key The value of the `Sec-WebSocket-Key` header
       * @param {Set} protocols The subprotocols
       * @param {http.IncomingMessage} req The request object
       * @param {Duplex} socket The network socket between the server and client
       * @param {Buffer} head The first packet of the upgraded stream
       * @param {Function} cb Callback
       * @throws {Error} If called more than once with the same socket
       * @private
       */
      completeUpgrade(extensions, key, protocols, req, socket, head, cb) {
        if (!socket.readable || !socket.writable) return socket.destroy();
        if (socket[kWebSocket]) {
          throw new Error(
            "server.handleUpgrade() was called more than once with the same socket, possibly due to a misconfiguration"
          );
        }
        if (this._state > RUNNING) return abortHandshake(socket, 503);
        const digest = createHash("sha1").update(key + GUID).digest("base64");
        const headers = [
          "HTTP/1.1 101 Switching Protocols",
          "Upgrade: websocket",
          "Connection: Upgrade",
          `Sec-WebSocket-Accept: ${digest}`
        ];
        const ws = new this.options.WebSocket(null, void 0, this.options);
        if (protocols.size) {
          const protocol = this.options.handleProtocols ? this.options.handleProtocols(protocols, req) : protocols.values().next().value;
          if (protocol) {
            headers.push(`Sec-WebSocket-Protocol: ${protocol}`);
            ws._protocol = protocol;
          }
        }
        if (extensions[PerMessageDeflate.extensionName]) {
          const params = extensions[PerMessageDeflate.extensionName].params;
          const value = extension.format({
            [PerMessageDeflate.extensionName]: [params]
          });
          headers.push(`Sec-WebSocket-Extensions: ${value}`);
          ws._extensions = extensions;
        }
        this.emit("headers", headers, req);
        socket.write(headers.concat("\r\n").join("\r\n"));
        socket.removeListener("error", socketOnError);
        ws.setSocket(socket, head, {
          allowSynchronousEvents: this.options.allowSynchronousEvents,
          maxBufferedChunks: this.options.maxBufferedChunks,
          maxFragments: this.options.maxFragments,
          maxPayload: this.options.maxPayload,
          skipUTF8Validation: this.options.skipUTF8Validation
        });
        if (this.clients) {
          this.clients.add(ws);
          ws.on("close", () => {
            this.clients.delete(ws);
            if (this._shouldEmitClose && !this.clients.size) {
              process.nextTick(emitClose, this);
            }
          });
        }
        cb(ws, req);
      }
    };
    module2.exports = WebSocketServer2;
    function addListeners(server2, map) {
      for (const event of Object.keys(map)) server2.on(event, map[event]);
      return function removeListeners() {
        for (const event of Object.keys(map)) {
          server2.removeListener(event, map[event]);
        }
      };
    }
    function emitClose(server2) {
      server2._state = CLOSED;
      server2.emit("close");
    }
    function socketOnError() {
      this.destroy();
    }
    function abortHandshake(socket, code, message, headers) {
      message = message || http2.STATUS_CODES[code];
      headers = {
        Connection: "close",
        "Content-Type": "text/html",
        "Content-Length": Buffer.byteLength(message),
        ...headers
      };
      socket.once("finish", socket.destroy);
      socket.end(
        `HTTP/1.1 ${code} ${http2.STATUS_CODES[code]}\r
` + Object.keys(headers).map((h) => `${h}: ${headers[h]}`).join("\r\n") + "\r\n\r\n" + message
      );
    }
    function abortHandshakeOrEmitwsClientError(server2, req, socket, code, message, headers) {
      if (server2.listenerCount("wsClientError")) {
        const err = new Error(message);
        Error.captureStackTrace(err, abortHandshakeOrEmitwsClientError);
        server2.emit("wsClientError", err, socket, req);
      } else {
        abortHandshake(socket, code, message, headers);
      }
    }
  }
});

// ../../work/node_modules/ws/index.js
var require_ws = __commonJS({
  "../../work/node_modules/ws/index.js"(exports2, module2) {
    "use strict";
    var createWebSocketStream = require_stream();
    var extension = require_extension();
    var PerMessageDeflate = require_permessage_deflate();
    var Receiver = require_receiver();
    var Sender = require_sender();
    var subprotocol = require_subprotocol();
    var WebSocket = require_websocket();
    var WebSocketServer2 = require_websocket_server();
    WebSocket.createWebSocketStream = createWebSocketStream;
    WebSocket.extension = extension;
    WebSocket.PerMessageDeflate = PerMessageDeflate;
    WebSocket.Receiver = Receiver;
    WebSocket.Sender = Sender;
    WebSocket.Server = WebSocketServer2;
    WebSocket.subprotocol = subprotocol;
    WebSocket.WebSocket = WebSocket;
    WebSocket.WebSocketServer = WebSocketServer2;
    module2.exports = WebSocket;
  }
});

// server/hits.mjs
var hits;
var init_hits = __esm({
  "server/hits.mjs"() {
    hits = [
      {
        "q": "Quel titre de France Gall rend hommage \xE0 la chanteuse de jazz Ella Fitzgerald ?",
        "a": [
          "Ella, elle l\u2019a",
          "Quand la musique est bonne",
          "Les Sunlights des tropiques",
          "Tous les cris les S.O.S."
        ],
        "k": 0,
        "e": "Ella, elle l\u2019a \u2014 France Gall",
        "cat": 6,
        "song": 0
      },
      {
        "q": "Quel titre de Daniel Balavoine associe un verbe de secours au sentiment amoureux ?",
        "a": [
          "Sauver l\u2019amour",
          "Un autre monde",
          "L\u2019Envie",
          "Je te donne"
        ],
        "k": 0,
        "e": "Sauver l\u2019amour \u2014 Daniel Balavoine",
        "cat": 6,
        "song": 1
      },
      {
        "q": "Quel titre de Goldman porte un jugement positif sur la musique ?",
        "a": [
          "Quand la musique est bonne",
          "Trois nuits par semaine",
          "Partenaire particulier",
          "Pour le plaisir"
        ],
        "k": 0,
        "e": "Quand la musique est bonne \u2014 Jean-Jacques Goldman",
        "cat": 6,
        "song": 2
      },
      {
        "q": "Quel tube de T\xE9l\xE9phone imagine une r\xE9alit\xE9 diff\xE9rente de la n\xF4tre ?",
        "a": [
          "Un autre monde",
          "Plus pr\xE8s des \xE9toiles",
          "Femme lib\xE9r\xE9e",
          "La Groupie du pianiste"
        ],
        "k": 0,
        "e": "Un autre monde \u2014 T\xE9l\xE9phone",
        "cat": 6,
        "song": 3
      },
      {
        "q": "Quel titre d\u2019Indochine \xE9voque une fr\xE9quence nocturne dans un calendrier ?",
        "a": [
          "Trois nuits par semaine",
          "Les Sunlights des tropiques",
          "Elle a les yeux revolver",
          "Ella, elle l\u2019a"
        ],
        "k": 0,
        "e": "Trois nuits par semaine \u2014 Indochine",
        "cat": 6,
        "song": 4
      },
      {
        "q": "Quel titre du groupe Gold nous rapproche des astres ?",
        "a": [
          "Plus pr\xE8s des \xE9toiles",
          "L\u2019Envie",
          "Tous les cris les S.O.S.",
          "Sauver l\u2019amour"
        ],
        "k": 0,
        "e": "Plus pr\xE8s des \xE9toiles \u2014 Gold",
        "cat": 6,
        "song": 5
      },
      {
        "q": "Quel tube de Gilbert Montagn\xE9 m\xE9lange anglais et fran\xE7ais pour nous faire danser au soleil ?",
        "a": [
          "Les Sunlights des tropiques",
          "Partenaire particulier",
          "Je te donne",
          "Quand la musique est bonne"
        ],
        "k": 0,
        "e": "Les Sunlights des tropiques \u2014 Gilbert Montagn\xE9",
        "cat": 6,
        "song": 6
      },
      {
        "q": "Quelle chanson de Johnny Hallyday \xE9crite par Goldman porte un titre synonyme de d\xE9sir ?",
        "a": [
          "L\u2019Envie",
          "Femme lib\xE9r\xE9e",
          "Pour le plaisir",
          "Un autre monde"
        ],
        "k": 0,
        "e": "L\u2019Envie \u2014 Johnny Hallyday",
        "cat": 6,
        "song": 7
      },
      {
        "q": "Quel tube de synthpop porte le m\xEAme nom que son groupe bordelais ?",
        "a": [
          "Partenaire particulier",
          "Elle a les yeux revolver",
          "La Groupie du pianiste",
          "Trois nuits par semaine"
        ],
        "k": 0,
        "e": "Partenaire particulier \u2014 Partenaire Particulier",
        "cat": 6,
        "song": 8
      },
      {
        "q": "Quel succ\xE8s de Cookie Dingler \xE9voque l\u2019ind\xE9pendance f\xE9minine ?",
        "a": [
          "Femme lib\xE9r\xE9e",
          "Tous les cris les S.O.S.",
          "Ella, elle l\u2019a",
          "Plus pr\xE8s des \xE9toiles"
        ],
        "k": 0,
        "e": "Femme lib\xE9r\xE9e \u2014 Cookie Dingler",
        "cat": 6,
        "song": 9
      },
      {
        "q": "Quel titre de Marc Lavoine compare un regard \xE0 une arme ?",
        "a": [
          "Elle a les yeux revolver",
          "Je te donne",
          "Sauver l\u2019amour",
          "Les Sunlights des tropiques"
        ],
        "k": 0,
        "e": "Elle a les yeux revolver \u2014 Marc Lavoine",
        "cat": 6,
        "song": 10
      },
      {
        "q": "Quel titre de Daniel Balavoine contient un signal international de d\xE9tresse ?",
        "a": [
          "Tous les cris les S.O.S.",
          "Pour le plaisir",
          "Quand la musique est bonne",
          "L\u2019Envie"
        ],
        "k": 0,
        "e": "Tous les cris les S.O.S. \u2014 Daniel Balavoine",
        "cat": 6,
        "song": 11
      },
      {
        "q": "Quel duo franco-anglais de Goldman et Michael Jones \xE9voque le partage ?",
        "a": [
          "Je te donne",
          "La Groupie du pianiste",
          "Un autre monde",
          "Partenaire particulier"
        ],
        "k": 0,
        "e": "Je te donne \u2014 Jean-Jacques Goldman et Michael Jones",
        "cat": 6,
        "song": 12
      },
      {
        "q": "Quel tube d\u2019Herbert L\xE9onard \xE9voque le bonheur de faire quelque chose gratuitement, juste par envie ?",
        "a": [
          "Pour le plaisir",
          "Ella, elle l\u2019a",
          "Trois nuits par semaine",
          "Femme lib\xE9r\xE9e"
        ],
        "k": 0,
        "e": "Pour le plaisir \u2014 Herbert L\xE9onard",
        "cat": 6,
        "song": 13
      },
      {
        "q": "Quel titre de Michel Berger raconte l\u2019attente d\u2019une admiratrice d\u2019un musicien ?",
        "a": [
          "La Groupie du pianiste",
          "Sauver l\u2019amour",
          "Plus pr\xE8s des \xE9toiles",
          "Elle a les yeux revolver"
        ],
        "k": 0,
        "e": "La Groupie du pianiste \u2014 Michel Berger",
        "cat": 6,
        "song": 14
      }
    ];
  }
});

// server/bank.mjs
var bank;
var init_bank = __esm({
  "server/bank.mjs"() {
    bank = [
      { "q": "Quelle est la capitale du Canada ?", "a": ["Toronto", "Ottawa", "Montr\xE9al", "Vancouver"], "k": 1, "e": "Ottawa se trouve en Ontario, \xE0 la fronti\xE8re du Qu\xE9bec.", "cat": 0 },
      { "q": "Quel est le plus grand oc\xE9an du monde ?", "a": ["Atlantique", "Indien", "Pacifique", "Arctique"], "k": 2, "e": "Le Pacifique s\xE9pare notamment l\u2019Asie et les Am\xE9riques.", "cat": 0 },
      { "q": "Quel animal figure sur le logo du WWF ?", "a": ["Panda g\xE9ant", "Tigre", "\xC9l\xE9phant", "Ours polaire"], "k": 0, "e": "Le panda noir et blanc est son embl\xE8me depuis 1961.", "cat": 0 },
      { "q": "Dans quel pays se trouve la ville de Kyoto ?", "a": ["Chine", "Cor\xE9e du Sud", "Japon", "Tha\xEFlande"], "k": 2, "e": "Kyoto fut la capitale imp\xE9riale du Japon pendant plus de mille ans.", "cat": 0 },
      { "q": "Lequel de ces m\xE9taux est liquide \xE0 20 \xB0C sous pression normale ?", "a": ["Fer", "Mercure", "Cuivre", "Aluminium"], "k": 1, "e": "Le mercure fond vers \u221239 \xB0C.", "cat": 0 },
      { "q": "Quel est l\u2019ingr\xE9dient principal du guacamole ?", "a": ["Concombre", "Avocat", "Courgette", "Petit pois"], "k": 1, "e": "La chair de l\u2019avocat donne au guacamole sa texture cr\xE9meuse.", "cat": 0 },
      { "q": "Quelle plan\xE8te est surnomm\xE9e la plan\xE8te rouge ?", "a": ["V\xE9nus", "Mars", "Jupiter", "Mercure"], "k": 1, "e": "La couleur rouge\xE2tre de Mars vient notamment des oxydes de fer de sa surface.", "cat": 0 },
      { "q": "Quel est le plus long fleuve coulant enti\xE8rement en France m\xE9tropolitaine ?", "a": ["La Seine", "La Loire", "Le Rh\xF4ne", "La Garonne"], "k": 1, "e": "La Loire rejoint l\u2019Atlantique pr\xE8s de Saint-Nazaire.", "cat": 0 },
      { "q": "Quel gaz les plantes utilisent-elles pour fabriquer des sucres par photosynth\xE8se ?", "a": ["Oxyg\xE8ne", "Azote", "Dioxyde de carbone", "H\xE9lium"], "k": 2, "e": "Elles utilisent le carbone du CO\u2082 et lib\xE8rent du dioxyg\xE8ne.", "cat": 0 },
      { "q": "Quelle est la monnaie officielle du Japon ?", "a": ["Yuan", "Won", "Yen", "Dollar"], "k": 2, "e": "Le yen s\u2019\xE9crit avec le symbole \xA5.", "cat": 0 },
      { "q": "Quel peintre a r\xE9alis\xE9 La Nuit \xE9toil\xE9e ?", "a": ["Claude Monet", "Vincent van Gogh", "Pablo Picasso", "Salvador Dal\xED"], "k": 1, "e": "Van Gogh l\u2019a peinte en 1889 \xE0 Saint-R\xE9my-de-Provence.", "cat": 0 },
      { "q": "Quelle ville est surnomm\xE9e la Ville \xE9ternelle ?", "a": ["Ath\xE8nes", "Rome", "Paris", "Istanbul"], "k": 1, "e": "Le surnom de Rome remonte \xE0 l\u2019Antiquit\xE9.", "cat": 0 },
      { "q": "Quel est le symbole chimique de l\u2019or ?", "a": ["Ag", "Fe", "Au", "O"], "k": 2, "e": "Au vient du mot latin aurum.", "cat": 0 },
      { "q": "Quel est le plus grand d\xE9sert chaud du monde ?", "a": ["Gobi", "Kalahari", "Sahara", "Atacama"], "k": 2, "e": "Le Sahara s\u2019\xE9tend sur une grande partie de l\u2019Afrique du Nord.", "cat": 0 },
      { "q": "Quelle langue parle-t-on principalement au Br\xE9sil ?", "a": ["Espagnol", "Portugais", "Fran\xE7ais", "Anglais"], "k": 1, "e": "Le Br\xE9sil est le plus grand pays lusophone du monde.", "cat": 0 },
      { "q": "Quel acteur joue Jack dans le film Titanic ?", "a": ["Brad Pitt", "Leonardo DiCaprio", "Tom Cruise", "Matt Damon"], "k": 1, "e": "Leonardo DiCaprio joue Jack face \xE0 Kate Winslet, qui incarne Rose.", "cat": 1 },
      { "q": "Dans quelle saga trouve-t-on le personnage de Dark Vador ?", "a": ["Star Trek", "Harry Potter", "Star Wars", "Le Seigneur des anneaux"], "k": 2, "e": "Dark Vador appara\xEEt d\xE8s le premier film sorti en 1977.", "cat": 1 },
      { "q": "Dans quelle \xE9cole Harry Potter entre-t-il \xE0 onze ans ?", "a": ["Beauxb\xE2tons", "Poudlard", "Durmstrang", "Ilvermorny"], "k": 1, "e": "Poudlard est le nom fran\xE7ais de Hogwarts.", "cat": 1 },
      { "q": "Qui incarne Tony Stark dans Iron Man en 2008 ?", "a": ["Chris Evans", "Robert Downey Jr.", "Chris Hemsworth", "Mark Ruffalo"], "k": 1, "e": "Robert Downey Jr. a lanc\xE9 l\u2019univers cin\xE9matographique Marvel avec ce r\xF4le.", "cat": 1 },
      { "q": "Dans quelle s\xE9rie trouve-t-on le caf\xE9 Central Perk ?", "a": ["How I Met Your Mother", "Friends", "The Office", "Brooklyn Nine-Nine"], "k": 1, "e": "Les six amis s\u2019y retrouvent sur le fameux canap\xE9 orange.", "cat": 1 },
      { "q": "Dans quel film un poisson-clown traverse-t-il l\u2019oc\xE9an pour retrouver son fils ?", "a": ["L\xE0-haut", "Ratatouille", "Le Monde de Nemo", "Toy Story"], "k": 2, "e": "Marin part \xE0 la recherche de Nemo avec Dory.", "cat": 1 },
      { "q": "Qui incarne Jack Sparrow dans les films Pirates des Cara\xEFbes ?", "a": ["Orlando Bloom", "Johnny Depp", "Hugh Jackman", "Jude Law"], "k": 1, "e": "Johnny Depp joue le capitaine du Black Pearl.", "cat": 1 },
      { "q": "Quelle s\xE9rie se d\xE9roule \xE0 Hawkins, dans l\u2019Indiana ?", "a": ["Dark", "Stranger Things", "The Walking Dead", "Lost"], "k": 1, "e": "Le laboratoire de Hawkins est au c\u0153ur de Stranger Things.", "cat": 1 },
      { "q": "Quel ogre partage ses aventures avec un \xE2ne bavard ?", "a": ["Shrek", "Gargantua", "Hagrid", "Ob\xE9lix"], "k": 0, "e": "Shrek vit dans un marais dont il veut retrouver la tranquillit\xE9.", "cat": 1 },
      { "q": "Quel costume de super-h\xE9ros porte Peter Parker ?", "a": ["Batman", "Iron Man", "Spider-Man", "Superman"], "k": 2, "e": "Une morsure d\u2019araign\xE9e transforme Peter en Spider-Man.", "cat": 1 },
      { "q": "Dans quel jeu t\xE9l\xE9vis\xE9 le banquier propose-t-il de racheter une bo\xEEte ?", "a": ["Le Maillon faible", "\xC0 prendre ou \xE0 laisser", "N\u2019oubliez pas les paroles", "Questions pour un champion"], "k": 1, "e": "Le candidat peut conserver sa bo\xEEte ou accepter l\u2019offre du banquier.", "cat": 1 },
      { "q": "Dans quel film Tom Hanks traverse-t-il les \xC9tats-Unis en courant ?", "a": ["Forrest Gump", "Rain Man", "Philadelphia", "Seul au monde"], "k": 0, "e": "Forrest se met \xE0 courir et poursuit sa route pendant plus de trois ans.", "cat": 1 },
      { "q": "Quelle famille de dessin anim\xE9 habite \xE0 Springfield avec le b\xE9b\xE9 Maggie ?", "a": ["Les Griffin", "Les Simpson", "Les Pierrafeu", "Les Jetson"], "k": 1, "e": "Maggie est la petite s\u0153ur de Bart et Lisa Simpson.", "cat": 1 },
      { "q": "Quel acteur incarne le personnage principal de Mr. Bean ?", "a": ["Ricky Gervais", "Rowan Atkinson", "Hugh Laurie", "Sacha Baron Cohen"], "k": 1, "e": "Rowan Atkinson a aussi jou\xE9 l\u2019espion Johnny English.", "cat": 1 },
      { "q": "Dans quel film Buzz l\u2019\xC9clair rencontre-t-il Woody ?", "a": ["Cars", "Toy Story", "Monstres & Cie", "WALL-E"], "k": 1, "e": "Le ranger de l\u2019espace rejoint les jouets d\u2019Andy dans Toy Story.", "cat": 1 },
      { "q": "Quel animal produit des crottes en forme de cubes ?", "a": ["Le koala", "Le wombat", "Le lapin", "Le lama"], "k": 1, "e": "La forme se dessine dans l\u2019intestin du wombat, un marsupial australien.", "cat": 2 },
      { "q": "Quel animal national de l\u2019\xC9cosse serait difficile \xE0 photographier ?", "a": ["Le dragon", "Le ph\xE9nix", "La licorne", "Le griffon"], "k": 2, "e": "La licorne figure m\xEAme sur les armoiries royales.", "cat": 2 },
      { "q": "Chez quel animal le m\xE2le porte-t-il les petits dans une poche ?", "a": ["L\u2019hippocampe", "Le kangourou", "Le panda", "Le manchot"], "k": 0, "e": "La femelle d\xE9pose ses \u0153ufs dans la poche du m\xE2le.", "cat": 2 },
      { "q": "Qu\u2019est-ce qui donne sa couleur au flamant rose ?", "a": ["Le soleil", "Le sel", "Les pigments de sa nourriture", "La couleur de l\u2019eau"], "k": 2, "e": "Les carot\xE9no\xEFdes des algues et de petits crustac\xE9s colorent ses plumes.", "cat": 2 },
      { "q": "O\xF9 la loutre de mer peut-elle ranger son caillou pr\xE9f\xE9r\xE9 ?", "a": ["Sous sa patte avant", "Dans son oreille", "Dans sa queue", "Sur son nez"], "k": 0, "e": "Elle a un pli de peau sous chaque patte avant qui lui sert de poche.", "cat": 2 },
      { "q": "Quel mot peut-on former avec toutes les lettres de CHIEN ?", "a": ["CH\xCANE", "NICHE", "CHA\xCENE", "CHIC"], "k": 1, "e": "Les lettres changent de place sans rien ajouter ni retirer.", "cat": 2 },
      { "q": "Un train \xE9lectrique roule vers le sud en marche normale. O\xF9 part la fum\xE9e de son moteur ?", "a": ["Vers le nord", "Vers le sud", "Vers l\u2019ouest", "Il n\u2019y a pas de fum\xE9e"], "k": 3, "e": "Un moteur \xE9lectrique ne br\xFBle pas de carburant pour avancer.", "cat": 2 },
      { "q": "Combien de mois d\u2019une ann\xE9e ont au moins 28 jours ?", "a": ["Un", "Deux", "Onze", "Douze"], "k": 3, "e": "M\xEAme f\xE9vrier en compte au moins 28.", "cat": 2 },
      { "q": "Vous doublez la personne class\xE9e deuxi\xE8me. Quelle est votre place juste apr\xE8s ?", "a": ["Premi\xE8re", "Deuxi\xE8me", "Troisi\xE8me", "Derni\xE8re"], "k": 1, "e": "Vous prenez sa place. La personne en t\xEAte est toujours devant.", "cat": 2 },
      { "q": "Que p\xE8se le plus lourd dans la m\xEAme cuisine ?", "a": ["1 kg de plumes", "1 kg de plomb", "M\xEAme poids", "\xC7a d\xE9pend de la couleur"], "k": 2, "e": "Un kilo reste un kilo. Les plumes prennent simplement plus de place.", "cat": 2 },
      { "q": "Un coq pond un \u0153uf sur le toit. De quel c\xF4t\xE9 roule-t-il ?", "a": ["\xC0 gauche", "\xC0 droite", "Vers la goutti\xE8re", "Il n\u2019y a pas d\u2019\u0153uf"], "k": 3, "e": "Seule la poule pond des \u0153ufs.", "cat": 2 },
      { "q": "Combien de fois peut-on soustraire 10 \xE0 100 avant que le nombre de d\xE9part change ?", "a": ["Une fois", "Deux fois", "Dix fois", "Jamais"], "k": 0, "e": "D\xE8s la premi\xE8re soustraction, il reste 90.", "cat": 2 },
      { "q": "Qui gagne la course dans la fable de La Fontaine o\xF9 le li\xE8vre prend son temps ?", "a": ["Un renard", "Une tortue", "Un escargot", "Un h\xE9risson"], "k": 1, "e": "La tortue avance sans s\u2019arr\xEAter et franchit la ligne la premi\xE8re.", "cat": 2 },
      { "q": "Deux p\xE8res et deux fils sont trois personnes. Comment est-ce possible ?", "a": ["Trois fr\xE8res", "Un p\xE8re et ses jumeaux", "Grand-p\xE8re, p\xE8re et fils", "Trois cousins"], "k": 2, "e": "La personne du milieu est \xE0 la fois p\xE8re et fils.", "cat": 2 },
      { "q": "Que peut-on casser sans le toucher, simplement en parlant ?", "a": ["Le silence", "Un verre blind\xE9", "Le plafond", "Un coffre-fort"], "k": 0, "e": "D\xE8s qu\u2019un son se fait entendre, le silence est rompu.", "cat": 2 },
      { "q": "Quel pays a adopt\xE9 l\u2019euro le 1\u1D49\u02B3 janvier 2026 ?", "a": ["La Su\xE8de", "La Bulgarie", "La Pologne", "La Hongrie"], "k": 1, "e": "La Bulgarie est devenue le 21\u1D49 membre de la zone euro.", "cat": 3 },
      { "q": "Quel animal a pris le relais du Serpent au Nouvel An chinois en f\xE9vrier 2026 ?", "a": ["Le Dragon", "Le Chien", "Le Cheval", "Le Singe"], "k": 2, "e": "L\u2019ann\xE9e du Cheval a commenc\xE9 le 17 f\xE9vrier.", "cat": 3 },
      { "q": "Quel pays a accueilli les Jeux olympiques d\u2019hiver de Milan-Cortina ?", "a": ["La Suisse", "La France", "L\u2019Autriche", "L\u2019Italie"], "k": 3, "e": "Milan et Cortina d\u2019Ampezzo se trouvent dans le nord de l\u2019Italie.", "cat": 3 },
      { "q": "Quels animaux sont Tina et Milo, les mascottes des Jeux d\u2019hiver 2026 ?", "a": ["Des hermines", "Des ours", "Des chamois", "Des marmottes"], "k": 0, "e": "Tina repr\xE9sente les Jeux olympiques et Milo les Jeux paralympiques.", "cat": 3 },
      { "q": "Quel sport a fait ses d\xE9buts olympiques \xE0 Milan-Cortina en 2026 ?", "a": ["Le curling", "Le ski-alpinisme", "Le biathlon", "Le snowboard"], "k": 1, "e": "Le ski-alpinisme combine mont\xE9e et descente \xE0 ski.", "cat": 3 },
      { "q": "Quelle ville a accueilli le 70\u1D49 concours Eurovision en mai 2026 ?", "a": ["Lisbonne", "Berlin", "Vienne", "Londres"], "k": 2, "e": "La capitale autrichienne a accueilli le concours \xE0 la Wiener Stadthalle.", "cat": 3 },
      { "q": "Quelle ville hongroise a re\xE7u la finale masculine de la Ligue des champions 2026 ?", "a": ["Prague", "Budapest", "Varsovie", "Zagreb"], "k": 1, "e": "La finale a eu lieu \xE0 la Pusk\xE1s Ar\xE9na, \xE0 Budapest.", "cat": 3 },
      { "q": "Quel trio a accueilli la Coupe du monde masculine de football 2026 ?", "a": ["Canada, \xC9tats-Unis, Mexique", "Br\xE9sil, Uruguay, Argentine", "Espagne, Portugal, Maroc", "Japon, Chine, Cor\xE9e du Sud"], "k": 0, "e": "La FIFA a r\xE9parti les rencontres entre seize villes h\xF4tes.", "cat": 3 },
      { "q": "Combien de s\xE9lections \xE9taient en lice au Mondial masculin 2026 ?", "a": ["24", "32", "40", "48"], "k": 3, "e": "Le tournoi est pass\xE9 de 32 \xE0 48 \xE9quipes, pour 104 matchs.", "cat": 3 },
      { "q": "De quelle ville est parti le Tour de France masculin en juillet 2026 ?", "a": ["Nice", "Bruxelles", "Barcelone", "Bordeaux"], "k": 2, "e": "La capitale catalane a lanc\xE9 le Tour avec un contre-la-montre par \xE9quipes.", "cat": 3 },
      { "q": "Quel ph\xE9nom\xE8ne a plong\xE9 une partie de l\u2019Espagne dans l\u2019ombre le 12 ao\xFBt 2026 ?", "a": ["Une \xE9clipse totale de Soleil", "Une \xE9clipse de Lune", "Une aurore polaire", "Le passage de V\xE9nus"], "k": 0, "e": "La bande de totalit\xE9 a aussi travers\xE9 le Groenland et l\u2019Islande.", "cat": 3 },
      { "q": "Quelle route am\xE9ricaine mythique a f\xEAt\xE9 ses 100 ans en 2026 ?", "a": ["La Route 1", "La Route 66", "La Route 51", "La Route 99"], "k": 1, "e": "Cr\xE9\xE9e en 1926, la Route 66 reliait Chicago \xE0 la Californie.", "cat": 3 },
      { "q": "Dans quel pays se trouve Oulu, capitale europ\xE9enne de la culture 2026 ?", "a": ["En Gr\xE8ce", "En Irlande", "En Finlande", "En Croatie"], "k": 2, "e": "Oulu a partag\xE9 le titre avec Tren\u010D\xEDn, en Slovaquie.", "cat": 3 },
      { "q": "Quelle profession f\xE9minine a eu son ann\xE9e internationale de l\u2019ONU en 2026 ?", "a": ["Les aviatrices", "Les agricultrices", "Les architectes", "Les musiciennes"], "k": 1, "e": "L\u2019ONU a mis en lumi\xE8re le r\xF4le des agricultrices dans l\u2019alimentation.", "cat": 3 },
      { "q": "Quelle \xE9dition des Oscars s\u2019est tenue en mars 2026 ?", "a": ["La 88\u1D49", "La 90\u1D49", "La 98\u1D49", "La 100\u1D49"], "k": 2, "e": "La 98\u1D49 c\xE9r\xE9monie a r\xE9compens\xE9 les films de 2025.", "cat": 3 },
      { "q": "Les pieuvres poss\xE8dent trois c\u0153urs.", "a": ["Vrai", "Faux"], "k": 0, "e": "Deux c\u0153urs envoient le sang vers les branchies, le troisi\xE8me vers le corps.", "cat": 4 },
      { "q": "La Grande Muraille de Chine est visible \xE0 l\u2019\u0153il nu depuis la Lune.", "a": ["Vrai", "Faux"], "k": 1, "e": "C\u2019est une id\xE9e re\xE7ue. Elle n\u2019est pas discernable \xE0 l\u2019\u0153il nu depuis la Lune.", "cat": 4 },
      { "q": "Les bananes sont des baies au sens botanique.", "a": ["Vrai", "Faux"], "k": 0, "e": "La banane est un fruit charnu issu d\u2019un seul ovaire.", "cat": 4 },
      { "q": "Le mont Everest est la plus haute montagne du monde mesur\xE9e depuis le niveau de la mer.", "a": ["Vrai", "Faux"], "k": 0, "e": "Son altitude au-dessus du niveau de la mer est la plus \xE9lev\xE9e.", "cat": 4 },
      { "q": "Les requins sont des mammif\xE8res.", "a": ["Vrai", "Faux"], "k": 1, "e": "Les requins sont des poissons cartilagineux.", "cat": 4 },
      { "q": "Un \xE9clair peut \xEAtre plus chaud que la surface du Soleil.", "a": ["Vrai", "Faux"], "k": 0, "e": "Le canal d\u2019un \xE9clair peut atteindre une temp\xE9rature sup\xE9rieure \xE0 la surface solaire.", "cat": 4 },
      { "q": "Le c\u0153ur humain poss\xE8de cinq cavit\xE9s.", "a": ["Vrai", "Faux"], "k": 1, "e": "Le c\u0153ur humain poss\xE8de quatre cavit\xE9s.", "cat": 4 },
      { "q": "Un million s\u2019\xE9crit avec sept z\xE9ros.", "a": ["Vrai", "Faux"], "k": 1, "e": "Il faut six z\xE9ros pour \xE9crire 1 000 000.", "cat": 4 },
      { "q": "Les autruches peuvent voler.", "a": ["Vrai", "Faux"], "k": 1, "e": "Les autruches sont des oiseaux coureurs incapables de voler.", "cat": 4 },
      { "q": "Le corps humain adulte poss\xE8de g\xE9n\xE9ralement 206 os.", "a": ["Vrai", "Faux"], "k": 0, "e": "Plusieurs os fusionnent pendant la croissance. On en compte g\xE9n\xE9ralement 206 \xE0 l\u2019\xE2ge adulte.", "cat": 4 },
      { "q": "Le mont Blanc se trouve dans les Pyr\xE9n\xE9es.", "a": ["Vrai", "Faux"], "k": 0, "e": "Le mont Blanc appartient au massif des Alpes.", "cat": 4 },
      { "q": "Les dauphins sont des poissons.", "a": ["Vrai", "Faux"], "k": 1, "e": "Ce sont des mammif\xE8res marins.", "cat": 4 },
      { "q": "La lumi\xE8re du Soleil met environ huit minutes \xE0 atteindre la Terre.", "a": ["Vrai", "Faux"], "k": 0, "e": "Elle met un peu plus de huit minutes.", "cat": 4 },
      { "q": "Le Vatican est le plus petit \xC9tat souverain du monde en superficie.", "a": ["Vrai", "Faux"], "k": 0, "e": "Sa superficie est inf\xE9rieure \xE0 un demi-kilom\xE8tre carr\xE9.", "cat": 4 },
      { "q": "La Joconde est une \u0153uvre de Michel-Ange.", "a": ["Vrai", "Faux"], "k": 1, "e": "C\u2019est L\xE9onard de Vinci qui a peint ce portrait.", "cat": 4 },
      { "q": "Combien de cases compte un \xE9chiquier ?", "a": ["64", "72", "81", "100"], "k": 0, "e": "Huit lignes de huit cases donnent 64 cases.", "cat": 5 },
      { "q": "Combien de touches poss\xE8de un piano moderne standard ?", "a": ["64", "76", "88", "96"], "k": 2, "e": "Le clavier compte 52 touches blanches et 36 noires.", "cat": 5 },
      { "q": "Combien de kilom\xE8tres mesure un marathon officiel ?", "a": ["21,0975", "40", "42,195", "45"], "k": 2, "e": "La distance r\xE9glementaire est de 42 km et 195 m\xE8tres.", "cat": 5 },
      { "q": "Avec son antenne install\xE9e en 2022, quelle hauteur atteint la tour Eiffel ?", "a": ["280 m", "300 m", "324 m", "330 m"], "k": 3, "e": "La nouvelle antenne a ajout\xE9 six m\xE8tres aux 324 m\xE8tres pr\xE9c\xE9dents.", "cat": 5 },
      { "q": "Quelle est la distance moyenne entre la Terre et la Lune ?", "a": ["38 400 km", "384 400 km", "1,5 million de km", "150 millions de km"], "k": 1, "e": "La distance varie au fil de l\u2019orbite lunaire, autour de 384 400 km.", "cat": 5 },
      { "q": "Combien de secondes y a-t-il dans une journ\xE9e de 24 heures ?", "a": ["3 600", "43 200", "86 400", "100 000"], "k": 2, "e": "24 heures \xD7 60 minutes \xD7 60 secondes donnent 86 400 secondes.", "cat": 5 },
      { "q": "Combien de minutes dure une mi-temps r\xE9glementaire de football \xE0 onze senior, hors arr\xEAts de jeu ?", "a": ["35", "40", "45", "50"], "k": 2, "e": "Les deux p\xE9riodes totalisent 90 minutes.", "cat": 5 },
      { "q": "Au volley-ball en salle, combien de joueurs par \xE9quipe sont sur le terrain ?", "a": ["5", "6", "7", "8"], "k": 1, "e": "Deux \xE9quipes de six joueurs se font face.", "cat": 5 },
      { "q": "Combien de jours comptent quatre ann\xE9es cons\xE9cutives dont une bissextile ?", "a": ["1 440", "1 460", "1 461", "1 464"], "k": 2, "e": "Trois fois 365 jours, plus 366 jours.", "cat": 5 },
      { "q": "Combien de centim\xE8tres mesure la diagonale d\u2019un t\xE9l\xE9viseur de 55 pouces, \xE0 1 cm pr\xE8s ?", "a": ["110", "125", "140", "155"], "k": 2, "e": "Un pouce mesure 2,54 cm. La diagonale fait 139,7 cm.", "cat": 5 },
      { "q": "Combien de bouteilles de 75 cl faut-il pour remplir 30 verres de 15 cl ?", "a": ["4", "5", "6", "8"], "k": 2, "e": "Une bouteille remplit cinq verres. Il en faut donc six.", "cat": 5 },
      { "q": "Combien de cartes contient un jeu de tarot fran\xE7ais complet, excuse comprise ?", "a": ["52", "54", "72", "78"], "k": 3, "e": "Il y a 56 cartes de couleur, 21 atouts et l\u2019excuse.", "cat": 5 },
      { "q": "Combien de faces carr\xE9es compte un cube ?", "a": ["4", "6", "8", "12"], "k": 1, "e": "Un cube a six faces, huit sommets et douze ar\xEAtes.", "cat": 5 },
      { "q": "Combien de minutes repr\xE9sentent 12 \xE9pisodes de 48 minutes ?", "a": ["480", "528", "576", "600"], "k": 2, "e": "Cela fait 576 minutes, soit 9 h 36 de s\xE9rie.", "cat": 5 },
      { "q": "Avec 12 coups de minuit espac\xE9s d\u2019une seconde, combien de secondes s\xE9parent le premier du dernier ?", "a": ["10", "11", "12", "13"], "k": 1, "e": "Entre douze coups, il y a onze intervalles.", "cat": 5 },
      { "q": "Quel tube de Queen \xE9voque la poussi\xE8re dans son titre anglais ?", "a": ["Another One Bites the Dust", "L\u2019Aventurier", "Dragostea Din Tei", "Blinding Lights"], "k": 0, "e": "Another One Bites the Dust \u2014 Queen", "cat": 6, "song": 0 },
      { "q": "Quel titre de Michael Jackson porte un pr\xE9nom double et figure sur Thriller ?", "a": ["Billie Jean", "Smells Like Teen Spirit", "Waka Waka", "Flowers"], "k": 0, "e": "Billie Jean \u2014 Michael Jackson", "cat": 6, "song": 1 },
      { "q": "Quel tube du groupe norv\xE9gien a-ha a un clip m\xEAlant dessins au crayon et prises de vues r\xE9elles ?", "a": ["Take On Me", "Wannabe", "Rolling in the Deep", "Espresso"], "k": 0, "e": "Take On Me \u2014 a-ha", "cat": 6, "song": 2 },
      { "q": "Quel tube d\u2019Indochine \xE9voque les aventures de Bob Morane ?", "a": ["L\u2019Aventurier", "One More Time", "Papaoutai", "Ordinary"], "k": 0, "e": "L\u2019Aventurier \u2014 Indochine", "cat": 6, "song": 3 },
      { "q": "Quel titre de Nirvana ouvre l\u2019album Nevermind ?", "a": ["Smells Like Teen Spirit", "Dragostea Din Tei", "Blinding Lights", "Another One Bites the Dust"], "k": 0, "e": "Smells Like Teen Spirit \u2014 Nirvana", "cat": 6, "song": 4 },
      { "q": "Quel premier single a lanc\xE9 les Spice Girls en 1996 ?", "a": ["Wannabe", "Waka Waka", "Flowers", "Billie Jean"], "k": 0, "e": "Wannabe \u2014 Spice Girls", "cat": 6, "song": 5 },
      { "q": "Quel tube du duo fran\xE7ais Daft Punk ouvre l\u2019album Discovery ?", "a": ["One More Time", "Rolling in the Deep", "Espresso", "Take On Me"], "k": 0, "e": "One More Time \u2014 Daft Punk", "cat": 6, "song": 6 },
      { "q": "Quel tube en roumain du groupe moldave O-Zone a fait danser l\u2019Europe en 2004 ?", "a": ["Dragostea Din Tei", "Papaoutai", "Ordinary", "L\u2019Aventurier"], "k": 0, "e": "Dragostea Din Tei \u2014 O-Zone", "cat": 6, "song": 7 },
      { "q": "Quelle chanson de Shakira \xE9tait l\u2019hymne officiel du Mondial 2010 en Afrique du Sud ?", "a": ["Waka Waka", "Blinding Lights", "Another One Bites the Dust", "Smells Like Teen Spirit"], "k": 0, "e": "Waka Waka \u2014 Shakira", "cat": 6, "song": 8 },
      { "q": "Quelle chanson d\u2019Adele ouvre l\u2019album 21 ?", "a": ["Rolling in the Deep", "Flowers", "Billie Jean", "Wannabe"], "k": 0, "e": "Rolling in the Deep \u2014 Adele", "cat": 6, "song": 9 },
      { "q": "Dans quel titre Stromae transforme-t-il une question sur un p\xE8re absent en un seul mot ?", "a": ["Papaoutai", "Espresso", "Take On Me", "One More Time"], "k": 0, "e": "Papaoutai \u2014 Stromae", "cat": 6, "song": 10 },
      { "q": "Quel tube de The Weeknd \xE9voque des lumi\xE8res aveuglantes dans son titre ?", "a": ["Blinding Lights", "Ordinary", "L\u2019Aventurier", "Dragostea Din Tei"], "k": 0, "e": "Blinding Lights \u2014 The Weeknd", "cat": 6, "song": 11 },
      { "q": "Quel tube de Miley Cyrus sorti en 2023 signifie \xAB fleurs \xBB en anglais ?", "a": ["Flowers", "Another One Bites the Dust", "Smells Like Teen Spirit", "Waka Waka"], "k": 0, "e": "Flowers \u2014 Miley Cyrus", "cat": 6, "song": 12 },
      { "q": "Quel tube de Sabrina Carpenter porte le nom d\u2019un caf\xE9 serr\xE9 ?", "a": ["Espresso", "Billie Jean", "Wannabe", "Rolling in the Deep"], "k": 0, "e": "Espresso \u2014 Sabrina Carpenter", "cat": 6, "song": 13 },
      { "q": "Quel tube d\u2019Alex Warren sorti en 2025 porte un titre qui signifie \xAB ordinaire \xBB ?", "a": ["Ordinary", "Take On Me", "One More Time", "Papaoutai"], "k": 0, "e": "Ordinary \u2014 Alex Warren", "cat": 6, "song": 14 }
    ];
  }
});

// server/game.mjs
function check(v, msg = "Commande invalide") {
  if (!v) throw Error(msg);
}
function clean(v, max) {
  check(typeof v === "string" && v.trim() && v.length <= max, "Texte manquant ou trop long");
  return v.trim().replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g, "").trim();
}
function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function prepare(s) {
  check(s && Array.isArray(s.order) && new Set(s.order).size === s.order.length);
  check(Array.isArray(s.extra) && s.extra.length <= 30);
  const extra = s.extra.map((v) => {
    check(Array.isArray(v.a) && v.a.length === 4 && Number.isInteger(v.k) && v.k >= 0 && v.k < 4);
    const a = v.a.map((x) => clean(x, 50));
    check(new Set(a).size === 4, "R\xE9ponses identiques");
    return { q: clean(v.q, 140), a, k: v.k, e: clean(v.e, 165), cat: 7 };
  });
  const pools = s.order.map((i) => {
    check(Number.isInteger(i) && i >= 0 && i < 7);
    const items = i === 6 && s.hits ? [...hits] : bank.filter((x) => x.cat === i);
    return s.mix ? shuffle(items) : items;
  });
  let count = s.count;
  check(Number.isInteger(count) && count >= 1 && count <= 15 * pools.length + extra.length, "Nombre de questions invalide");
  const selected = extra.slice(0, count);
  count -= selected.length;
  const out = pools.flatMap((p, i) => p.slice(0, Math.floor(count / pools.length) + (i < count % pools.length ? 1 : 0))).concat(selected);
  return out.map((item) => {
    const ids = item.a.map((_, i) => i);
    if (ids.length === 4) shuffle(ids);
    return { ...item, a: ids.map((i) => item.a[i]), k: ids.indexOf(item.k), audio: item.song !== void 0 && s.audio?.includes(item.song) };
  });
}
function points(ms, limit) {
  return Math.max(500, Math.min(1e3, 1e3 - Math.round(500 * ms / limit)));
}
function open(g, now) {
  g.i++;
  g.answers = {};
  g.rev++;
  if (g.i === g.deck.length) {
    g.phase = "podium";
    g.start = now;
    g.end = 0;
    return;
  }
  g.duration = g.hits && g.deck[g.i].cat === 6 ? Math.min(15e3, g.normal) : g.normal || g.duration;
  g.phase = "play";
  g.start = now;
  g.end = now + g.duration;
}
function reveal(g, now) {
  const q = g.deck[g.i];
  for (const t of g.teams) {
    const ans = g.answers[t.id];
    t.win = ans?.pick === q.k;
    t.delta = t.win ? points(ans.ms, g.duration) : 0;
    t.score += t.delta;
    if (t.win) {
      t.hits++;
      t.ms += ans.ms;
    }
  }
  g.phase = "reveal";
  g.start = now;
  g.end = now + 6500;
  g.rev++;
}
function tick(g, now) {
  if (g.end && now >= g.end) {
    if (g.phase === "play") reveal(g, now);
    else open(g, now);
    return true;
  }
  return false;
}
function act(g, user, m, online, now = Date.now()) {
  const { token, role } = user;
  check(typeof token === "string" && /^[a-f0-9]{32}$/.test(token), "Session invalide");
  const host = role === "host";
  if (host && !g.owner && m.type === "hello" && m.create) g.owner = token;
  check(g.owner, "Salon introuvable. V\xE9rifiez le code.");
  check(host ? g.owner === token : role === "team" && token !== g.owner, "Acc\xE8s refus\xE9");
  const t = g.teams.find((x) => x.token === token);
  if (m.type === "hello") return;
  if (host) {
    if (m.type === "start" && g.phase === "lobby") {
      check(g.teams.length === 3 && g.teams.every((t2) => online(t2.token)), "Il faut trois \xE9quipes connect\xE9es.");
      check(Number.isInteger(m.s.seconds) && m.s.seconds >= 5 && m.s.seconds <= 60);
      g.deck = prepare(m.s);
      g.hits = !!m.s.hits;
      g.normal = m.s.seconds * 1e3;
      g.round++;
      g.i = -1;
      open(g, now);
      return;
    }
    if (m.type === "reset" && g.phase === "podium") {
      const teams = g.teams.map(({ id, name, color, avatar, token: token2 }) => ({ id, name, color, avatar, token: token2, score: 0, hits: 0, ms: 0 }));
      Object.assign(g, { phase: "lobby", teams, deck: [], answers: {}, rev: g.rev + 1, i: -1 });
      return;
    }
    if (m.type === "kick" && g.phase === "lobby") {
      g.teams = g.teams.filter((x) => x.id !== m.id);
      return;
    }
    if (m.type === "hint" && g.phase === "play" && m.rev === g.rev) {
      g.deck[g.i].audio = false;
      return;
    }
  } else {
    if (m.type === "join" && g.phase === "lobby") {
      check(t || g.teams.length < 3, "Le salon est complet.");
      const name = clean(m.name, 20);
      check(name && !g.teams.some((x) => x !== t && x.name.toLowerCase() === name.toLowerCase()), "Choisissez un autre nom.");
      check(Number.isInteger(m.color) && m.color >= 0 && m.color < 6 && Number.isInteger(m.avatar) && m.avatar >= 0 && m.avatar < 12);
      check(!g.teams.some((x) => x !== t && x.color === m.color), "Couleur d\xE9j\xE0 choisie.");
      const profile = { name, color: m.color, avatar: m.avatar };
      if (t) Object.assign(t, profile);
      else g.teams.push({ ...profile, id: crypto.randomUUID(), token, score: 0, hits: 0, ms: 0 });
      return;
    }
    if (m.type === "vote" && t) {
      check(g.phase === "play" && m.rev === g.rev && now < g.end && now >= g.start, "Temps \xE9coul\xE9");
      check(!g.answers[t.id], "R\xE9ponse d\xE9j\xE0 enregistr\xE9e");
      check(Number.isInteger(m.pick) && m.pick >= 0 && m.pick < g.deck[g.i].a.length);
      g.answers[t.id] = { pick: m.pick, ms: now - g.start };
      if (Object.keys(g.answers).length === 3) reveal(g, now);
      return;
    }
  }
  throw Error("Action indisponible");
}
function view(g, u, online) {
  const { phase, rev, start, end, duration, round, i } = g;
  const t = g.teams.find((x) => x.token === u.token);
  const ranks = [...g.teams].sort((a, b) => b.score - a.score || b.hits - a.hits || a.ms - b.ms);
  const teams = g.teams.map(({ id, name, avatar, color, score, win, delta, token }) => ({
    id,
    name,
    avatar,
    color,
    score,
    win,
    delta,
    online: online(token),
    answered: !!g.answers?.[id],
    rank: ranks.findIndex((t2) => t2.id === id) + 1
  }));
  const state = { phase, rev, start, end, duration, round, i, total: g.deck?.length, teams, me: t?.id, pick: g.answers?.[t?.id]?.pick };
  if (phase === "play" || phase === "reveal") {
    const { q, a, k, e, cat, audio, song } = g.deck[i];
    state.item = { cat, q: audio && phase === "play" ? "Quel titre entendez-vous ?" : q, a, audio };
    if (u.role === "host") state.item.song = song;
    if (phase === "reveal") Object.assign(state.item, { k, e });
  }
  return state;
}
var fresh;
var init_game = __esm({
  "server/game.mjs"() {
    init_hits();
    init_bank();
    fresh = () => ({ phase: "lobby", teams: [], rev: 0, round: 0, expires: Date.now() + 864e5 });
  }
});

// server/room.mjs
var room_exports = {};
__export(room_exports, {
  Room: () => Room
});
var Room;
var init_room = __esm({
  "server/room.mjs"() {
    init_game();
    Room = class {
      constructor(game, connections, save) {
        this.g = game || fresh();
        this.clients = connections;
        this.save = save;
      }
      online = (token) => this.clients().some(([, u]) => u?.token === token);
      send(ws, data) {
        try {
          ws.send(JSON.stringify({ ...data, now: Date.now() }));
        } catch {
        }
      }
      broadcast() {
        for (const [ws, u] of this.clients()) if (u) this.send(ws, view(this.g, u, this.online));
      }
      update() {
        this.save(this.g);
        this.broadcast();
      }
      advance() {
        if (tick(this.g, Date.now())) this.update();
      }
      message(ws, raw, user, login) {
        this.advance();
        try {
          if (typeof raw !== "string" || raw.length > 48e3) throw Error("Message trop long");
          const m = JSON.parse(raw);
          if (m.type === "ping" && user) {
            this.send(ws, { pong: m.sent });
            return;
          }
          if (!user && m.type !== "hello") throw Error("Identifiez-vous");
          const u = user || { token: m.token, role: m.role };
          act(this.g, u, m, this.online);
          if (!user) login(u);
          this.update();
        } catch (error) {
          this.send(ws, { error: error.message, fatal: !user });
          if (!user) ws.close(4003, "refus");
        }
      }
    };
  }
});

// server/local.cjs
var http = require("node:http");
var fs = require("node:fs");
var path = require("node:path");
var os = require("node:os");
var { WebSocketServer } = require_ws();
var { Room: Room2 } = (init_room(), __toCommonJS(room_exports));
var root = path.join(__dirname, "..", "docs");
var port = Number(process.env.PORT) || 2027;
var lan = Object.values(os.networkInterfaces()).flat().find((x) => x.family === "IPv4" && !x.internal && /^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(x.address))?.address;
var origin = "http://" + (lan || "localhost") + ":" + port;
var server = http.createServer((req, res) => {
  let file = req.url.split("?")[0].slice(1) || "index.html";
  if (!/^[a-zA-Z0-9._-]+$/.test(file) || file.startsWith(".")) return res.writeHead(404).end();
  fs.readFile(path.join(root, file), (e, data) => {
    if (e) return res.writeHead(404).end();
    res.setHeader("content-type", { html: "text/html; charset=utf-8", js: "text/javascript; charset=utf-8", css: "text/css", woff2: "font/woff2", wav: "audio/wav", svg: "image/svg+xml" }[file.split(".").pop()] || "text/plain");
    res.end(data);
  });
});
var rooms = /* @__PURE__ */ new Map();
var sockets = new WebSocketServer({ server, maxPayload: 64e3 });
sockets.on("connection", (ws, req) => {
  if (req.headers.origin !== "http://" + req.headers.host || !/^\/[A-Z2-9]{6}$/.test(req.url)) return ws.close();
  const key = req.url;
  if (!rooms.has(key)) {
    const peers2 = /* @__PURE__ */ new Map();
    let timer;
    const room2 = new Room2(null, () => [...peers2.entries()], (g) => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (Date.now() >= g.expires) {
          rooms.delete(key);
          for (const socket of peers2.keys()) socket.close(4001);
        } else room2.advance();
      }, Math.max(1, (g.end || g.expires) - Date.now()));
    });
    rooms.set(key, { room: room2, peers: peers2 });
  }
  const { room, peers } = rooms.get(key);
  peers.set(ws, null);
  ws.on("message", (data) => room.message(ws, data.toString(), peers.get(ws), (u) => peers.set(ws, u)));
  ws.on("close", () => {
    peers.delete(ws);
    room.broadcast();
    if (!peers.size && !room.g.owner) rooms.delete(key);
  });
  ws.on("error", () => ws.terminate());
  ws.on("pong", () => ws.alive = true);
});
setInterval(() => {
  for (const ws of sockets.clients) {
    if (ws.alive === false) ws.terminate();
    else {
      ws.alive = false;
      ws.ping();
    }
  }
}, 12e3).unref();
server.listen(port, "0.0.0.0", () => {
  console.log("Pr\xE9sentateur  " + origin + "/?tv\nT\xE9l\xE9phones    " + origin + "\nGardez cette fen\xEAtre ouverte pendant la soir\xE9e.");
  if (process.argv.includes("--open")) require("child_process").execFile("open", [origin + "/?tv"]);
});
