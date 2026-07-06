import { ConfigService } from "@nestjs/config";
export declare class UploadService {
    private readonly configService;
    private readonly logger;
    private readonly uploadDir;
    constructor(configService: ConfigService);
    uploadFile(file: any, bucket?: string): Promise<string>;
}
