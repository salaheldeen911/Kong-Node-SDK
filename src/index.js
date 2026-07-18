"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PDFKongFake = exports.PDFKong = void 0;
var PDFKongClient_1 = require("./PDFKongClient");
Object.defineProperty(exports, "PDFKong", { enumerable: true, get: function () { return PDFKongClient_1.PDFKong; } });
var PDFKongFake_1 = require("./testing/PDFKongFake");
Object.defineProperty(exports, "PDFKongFake", { enumerable: true, get: function () { return PDFKongFake_1.PDFKongFake; } });
__exportStar(require("./exceptions"), exports);
__exportStar(require("./enums"), exports);
