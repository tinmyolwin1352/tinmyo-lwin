
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

export const processImageWithGemini = async (base64Image: string, prompt: string): Promise<string> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key လိုအပ်နေပါသည်။ ကျေးဇူးပြု၍ စနစ်ကို စစ်ဆေးပေးပါ။");
  }

  const ai = new GoogleGenAI({ apiKey });
  
  const match = base64Image.match(/^data:([^;]+);base64,(.+)$/);
  if (!match) {
    throw new Error("ဓာတ်ပုံ အမျိုးအစား မမှန်ကန်ပါ။");
  }
  const mimeType = match[1];
  const imageData = match[2];

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: imageData,
              mimeType: mimeType,
            },
          },
          {
            text: prompt,
          },
        ],
      },
    });

    let modifiedImageUrl = "";

    if (response.candidates && response.candidates[0].content.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          modifiedImageUrl = `data:image/png;base64,${part.inlineData.data}`;
          break;
        }
      }
    }

    if (!modifiedImageUrl) {
      const textResponse = response.text;
      if (textResponse) {
        throw new Error(`AI မှ ပြောကြားချက်: ${textResponse}`);
      }
      throw new Error("AI မှ ဓာတ်ပုံကို ပြုပြင်ပေးနိုင်ခြင်း မရှိပါ။ အခြား ဖော်ပြချက်ဖြင့် ပြန်လည် ကြိုးစားကြည့်ပါ။");
    }

    return modifiedImageUrl;
  } catch (error: any) {
    console.error("Gemini processing error:", error);
    throw new Error(error.message || "AI ဖြင့် ပြုပြင်ရာတွင် အခက်အခဲ ဖြစ်ပေါ်နေပါသည်။");
  }
};

export const chatWithGeminiStream = async (message: string, history: {role: string, parts: string}[], onChunk: (text: string) => void) => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error("API Key missing");

  const ai = new GoogleGenAI({ apiKey });
  const chat = ai.chats.create({
    model: 'gemini-3-flash-preview',
    config: {
      systemInstruction: 'You are a helpful and friendly AI assistant speaking in Burmese. You help users with image editing and general questions. Keep responses natural and culturally appropriate for Myanmar users.',
    }
  });

  const response = await chat.sendMessageStream({ message });
  
  for await (const chunk of response) {
    const text = chunk.text;
    if (text) onChunk(text);
  }
};

export const generateVideoFromProcess = async (
  originalBase64: string, 
  modifiedBase64: string,
  onProgress: (status: string, progress: number) => void
): Promise<string> => {
  const apiKey = process.env.API_KEY;
  const ai = new GoogleGenAI({ apiKey });

  const getCleanBase64 = (str: string) => str.split(',')[1];
  const getMime = (str: string) => str.match(/^data:([^;]+);/)?.[1] || 'image/png';

  onProgress("ဗီဒီယိုဖန်တီးရန် စတင်ပြင်ဆင်နေပါသည်...", 5);
  
  let operation = await ai.models.generateVideos({
    model: 'veo-3.1-fast-generate-preview',
    prompt: 'A high-quality smooth transition video showing the visual evolution from the first image to the second image, showcasing creative editing steps.',
    image: {
      imageBytes: getCleanBase64(originalBase64),
      mimeType: getMime(originalBase64),
    },
    config: {
      numberOfVideos: 1,
      resolution: '720p',
      lastFrame: {
        imageBytes: getCleanBase64(modifiedBase64),
        mimeType: getMime(modifiedBase64),
      },
      aspectRatio: '9:16'
    }
  });

  const progressSteps = [
    { msg: "ပုံရိပ်များကို ခွဲခြမ်းစိတ်ဖြာနေပါသည်...", p: 15 },
    { msg: "အသွင်ကူးပြောင်းမှုများကို ဖန်တီးနေပါသည်...", p: 30 },
    { msg: "လှုပ်ရှားမှု အစီအစဉ်များကို တွက်ချက်နေပါသည်...", p: 45 },
    { msg: "အရောင်အသွေးများကို တစ်ထပ်တည်းဖြစ်အောင် ညှိနေပါသည်...", p: 60 },
    { msg: "ဗီဒီယိုဖိုင်ကို တည်ဆောက်နေပါသည်...", p: 75 },
    { msg: "အရည်အသွေးကို စစ်ဆေးနေပါသည်...", p: 85 },
    { msg: "ပြီးစီးရန် စက္ကန့်အနည်းငယ်သာ လိုပါတော့သည်...", p: 95 }
  ];
  
  let stepIndex = 0;

  while (!operation.done) {
    const currentStep = progressSteps[Math.min(stepIndex, progressSteps.length - 1)];
    onProgress(currentStep.msg, currentStep.p);
    stepIndex++;
    
    await new Promise(resolve => setTimeout(resolve, 10000));
    operation = await ai.operations.getVideosOperation({ operation: operation });
  }

  onProgress("ဗီဒီယိုဖိုင်ကို ရယူနေပါသည်...", 99);
  const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
  if (!downloadLink) throw new Error("ဗီဒီယို ဖန်တီးရာတွင် အမှားတစ်ခု ဖြစ်ပွားခဲ့ပါသည်။");
  
  const videoResponse = await fetch(`${downloadLink}&key=${apiKey}`);
  const blob = await videoResponse.blob();
  return URL.createObjectURL(blob);
};
