import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

// Helper to convert URL to Base64
async function urlToBase64(url: string): Promise<string> {
  try {
    const response = await fetch(url);
    const blob = await response.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        // Remove data url prefix (e.g., "data:image/jpeg;base64,")
        const base64Data = base64String.split(",")[1];
        resolve(base64Data);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch (error) {
    console.error("Error converting URL to base64", error);
    throw new Error("Không thể tải ảnh sản phẩm.");
  }
}

function extractImageFromResponse(response: GenerateContentResponse): string {
  if (
    !response.candidates ||
    !response.candidates[0] ||
    !response.candidates[0].content ||
    !response.candidates[0].content.parts
  ) {
    throw new Error("Phản hồi từ AI không đúng định dạng.");
  }

  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  throw new Error("Không tìm thấy dữ liệu hình ảnh trong phản hồi của AI.");
}

export const generateVirtualTryOn = async (
  userImageBase64: string,
  productImageUrl: string,
): Promise<string> => {
  // Always create a new instance to ensure we capture the latest env var injection
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  // Convert product URL to base64
  const productBase64 = await urlToBase64(productImageUrl);

  // Clean user image base64 if needed (remove header)
  const cleanUserImage = userImageBase64.includes(",")
    ? userImageBase64.split(",")[1]
    : userImageBase64;

  const prompt = `
    Act as a professional fashion photo editor.
    Image 1 is the user (model).
    Image 2 is the garment (clothing product).
    
    Task: Digitally dress the user in Image 1 with the garment from Image 2.
    
    Requirements:
    1. Replace the user's current top/outfit with the new garment.
    2. Maintain the user's exact pose, facial expression, body shape, and skin tone.
    3. Preserve the original background and lighting of Image 1 exactly.
    4. Ensure realistic fabric folds, shadows, and fit appropriate to the user's body.
    5. The result must be photorealistic.
  `;

  const parts = [
    { text: prompt },
    { inlineData: { mimeType: "image/jpeg", data: cleanUserImage } },
    { inlineData: { mimeType: "image/jpeg", data: productBase64 } },
  ];

  try {
    // Use gemini-1.5-flash for better availability and free tier support
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: { parts },
      config: {
        // gemini-1.5-flash does not support imageSize: "1K"
      },
    });

    console.log("Gemini API Response:", JSON.stringify(response, null, 2)); // Log full response for debugging

    return extractImageFromResponse(response);
  } catch (error: any) {
    console.error("Gemini VTO Error:", error);

    // Check for quota exceeded error (429)
    if (
      error.status === 429 ||
      (error.message && error.message.includes("429"))
    ) {
      throw new Error(
        "Hệ thống đang quá tải (Lỗi 429). Vui lòng thử lại sau ít phút.",
      );
    }

    throw new Error(`Lỗi xử lý hình ảnh: ${error.message}`);
  }
};
