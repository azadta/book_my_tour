import { axiosInstance } from "@/api/axiosInstance";
import { APP_ROUTES } from "@/constants/AppRoutes";
import { FEEDBACK_MESSAGES } from "@/constants/feedbackMessages";
import axios from "axios";

type PresignResponse = {
  result: {
    uploadUrl: string;
    fileUrl: string;
  };
};

export const uploadImagesToS3 = async (
  files: File[],
  folder:
    | "avatars"
    | "packages"
    | "destinations"
    | "images"
    | "chats"
    | "reviews" = "images",
): Promise<string[]> => {
  const urls: string[] = [];

  for (const file of files) {
    const { data } = await axiosInstance.post<PresignResponse>(
      APP_ROUTES.IMAGE_UPLOADS.UPLOAD,
      {
        fileName: file.name,
        fileType: file.type,
        folder,
      },
    );
    const uploadUrl = data.result.uploadUrl;
    const fileUrl = data.result.fileUrl;
    if (!uploadUrl || !fileUrl) {
      throw new Error(FEEDBACK_MESSAGES.UPLOAD.ERROR.MISSING_PRESIGNED_URL);
    }
    await axios.put(uploadUrl, file, {
      headers: { ContentType: file.type },
    });
    urls.push(fileUrl);
  }
  return urls;
};
