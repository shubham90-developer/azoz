"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TrustedClients = void 0;
const mongoose_1 = require("mongoose");
const localizedString = {
    en: { type: String, required: true, trim: true },
    ar: { type: String, required: true, trim: true },
};
const mediaSchema = new mongoose_1.Schema({
    url: { type: String, required: true },
    publicId: { type: String, required: true },
}, { _id: false });
const trustedClientsSchema = new mongoose_1.Schema({
    trustedLabel: localizedString,
    count: localizedString,
    countLabel: localizedString,
    linkLabel: localizedString,
    linkHref: { type: String, required: true, trim: true },
    logos: { type: [mediaSchema], default: [] },
}, { timestamps: true });
exports.TrustedClients = (0, mongoose_1.model)("TrustedClients", trustedClientsSchema);
