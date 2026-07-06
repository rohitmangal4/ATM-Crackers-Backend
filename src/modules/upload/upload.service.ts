import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as fs from "fs";
import { join } from "path";

@Injectable()
export class UploadService {
  private readonly logger = new Logger(UploadService.name);
  private readonly uploadDir = join(__dirname, "..", "..", "public", "uploads");

  constructor(private readonly configService: ConfigService) {
    // Ensure local upload directory exists
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  async uploadFile(file: any, bucket = "products"): Promise<string> {
    const supabaseUrl = this.configService.get<string>("SUPABASE_URL");
    const supabaseServiceKey = this.configService.get<string>(
      "SUPABASE_SERVICE_ROLE_KEY",
    );

    const fileExt = file.originalname.split(".").pop();
    const cleanFileName = file.originalname
      .split(".")[0]
      .replace(/[^a-zA-Z0-9]/g, "_");
    const uniqueFileName = `${Date.now()}-${Math.round(
      Math.random() * 1e9,
    )}-${cleanFileName}.${fileExt}`;

    // 1. Try Supabase Upload if config is available and not a placeholder
    if (
      supabaseUrl &&
      supabaseServiceKey &&
      !supabaseUrl.includes("your-project")
    ) {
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
          this.logger.log(
            `File uploaded successfully to Supabase Storage: ${uniqueFileName}`,
          );
          // Return public URL
          return `${supabaseUrl}/storage/v1/object/public/${bucket}/${uniqueFileName}`;
        } else {
          const errMsg = await response.text();
          this.logger.warn(
            `Supabase upload failed, status ${response.status}: ${errMsg}. Falling back to local storage.`,
          );
        }
      } catch (err: any) {
        this.logger.warn(
          `Supabase upload error: ${err.message}. Falling back to local storage.`,
        );
      }
    }

    // 2. Local fallback
    try {
      const localFilePath = join(this.uploadDir, uniqueFileName);
      fs.writeFileSync(localFilePath, file.buffer);
      this.logger.log(`File saved locally: ${uniqueFileName}`);

      const apiUrl =
        this.configService.get<string>("API_URL") || "http://localhost:3001";
      return `${apiUrl}/uploads/${uniqueFileName}`;
    } catch (err: any) {
      this.logger.error(`Local upload fallback failed: ${err.message}`);
      // Fallback fallback: Unsplash placeholder
      return `https://images.unsplash.com/photo-1549490349-8643362247b5?w=500&auto=format&fit=crop&q=60`;
    }
  }
}
