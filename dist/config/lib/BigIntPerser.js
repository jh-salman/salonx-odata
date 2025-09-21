"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.serializeBigInt = serializeBigInt;
function serializeBigInt(obj) {
    if (Array.isArray(obj))
        return obj.map(serializeBigInt);
    if (obj && typeof obj === 'object') {
        const res = {};
        for (const key in obj) {
            if (!Object.prototype.hasOwnProperty.call(obj, key))
                continue;
            const value = obj[key];
            res[key] = typeof value === 'bigint' ? value.toString() : serializeBigInt(value);
        }
        return res;
    }
    return obj;
}
//# sourceMappingURL=BigIntPerser.js.map