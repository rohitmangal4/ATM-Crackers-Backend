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
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var UploadService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.UploadService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const fs = __importStar(require("fs"));
const path_1 = require("path");
let UploadService = UploadService_1 = class UploadService {
    configService;
    logger = new common_1.Logger(UploadService_1.name);
    uploadDir = (0, path_1.join)(__dirname, "..", "..", "public", "uploads");
    constructor(configService) {
        this.configService = configService;
        if (!fs.existsSync(this.uploadDir)) {
            fs.mkdirSync(this.uploadDir, { recursive: true });
        }
    }
    async uploadFile(file, bucket = "products") {
        const supabaseUrl = this.configService.get("SUPABASE_URL");
        const supabaseServiceKey = this.configService.get("SUPABASE_SERVICE_ROLE_KEY");
        const fileExt = file.originalname.split(".").pop();
        const cleanFileName = file.originalname
            .split(".")[0]
            .replace(/[^a-zA-Z0-9]/g, "_");
        const uniqueFileName = `${Date.now()}-${Math.round(Math.random() * 1e9)}-${cleanFileName}.${fileExt}`;
        if (supabaseUrl &&
            supabaseServiceKey &&
            !supabaseUrl.includes("your-project")) {
            try {
                const uploadUrl = `${supabaseUrl}/storage/v1/object/${bucket}/${uniqueFileName}`;
                const response = await fetch(uploadUrl, {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${supabaseServiceKey}`,
                        "Content-Type": file.mimetype,
                    },
                    body: file.buffer,
                });
                if (response.ok) {
                    this.logger.log(`File uploaded successfully to Supabase Storage: ${uniqueFileName}`);
                    return `${supabaseUrl}/storage/v1/object/public/${bucket}/${uniqueFileName}`;
                }
                else {
                    const errMsg = await response.text();
                    this.logger.warn(`Supabase upload failed, status ${response.status}: ${errMsg}. Falling back to local storage.`);
                }
            }
            catch (err) {
                this.logger.warn(`Supabase upload error: ${err.message}. Falling back to local storage.`);
            }
        }
        try {
            const localFilePath = (0, path_1.join)(this.uploadDir, uniqueFileName);
            fs.writeFileSync(localFilePath, file.buffer);
            this.logger.log(`File saved locally: ${uniqueFileName}`);
            const apiUrl = this.configService.get("API_URL") || "http://localhost:3001";
            return `${apiUrl}/uploads/${uniqueFileName}`;
        }
        catch (err) {
            this.logger.error(`Local upload fallback failed: ${err.message}`);
            return `https://images.unsplash.com/photo-1549490349-8643362247b5?w=500&auto=format&fit=crop&q=60`;
        }
    }
};
exports.UploadService = UploadService;
exports.UploadService = UploadService = UploadService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], UploadService);
//# sourceMappingURL=upload.service.js.map