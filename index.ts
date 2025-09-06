import { GoogleGenAI } from "@google/genai";
import * as fs from "node:fs";

async function main() {
  const argv = Bun.argv;
  if (argv.length < 4) {
    console.error("Usage: bun run index.ts <input> <output>");
    process.exit(1);
  }

  const output = argv[3]!;

  const imagePath = argv[2]!;
  const imageData = fs.readFileSync(imagePath);
  const base64Image = imageData.toString("base64");

  const prompt = [
    {
      text: `create a 1/7 scale commercialized figurine of thecharacters in the picture, in a realistic style, in a reaenvironment. The figurine is placed on a computerdesk.The figurine has a round transparent acrylicbase, with no text on the base. The content on thecomputer screen is the Zbrush modeling process othis fiqurine.Next to the computer screen is a BANDAl-style toy packaging box printed with theoriginal artwork.,The packaging features two dimensional flat illustrations.Maintain consistency with the image`
    },
    {
      inlineData: {
        mimeType: "image/png",
        data: base64Image,
      },
    },
  ];

  const ai = new GoogleGenAI({ apiKey: process.env.GOOGLE_API_KEY });

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-image-preview",
    contents: prompt,
  });
  for (const part of response!.candidates![0]!.content!.parts!) {
    if (part.text) {
      console.log(part.text);
    } else if (part.inlineData) {
      const imageData = part.inlineData.data;
      const buffer = Buffer.from(imageData!, "base64");

      fs.writeFileSync(output, buffer);
      console.log(`Image saved as ${output}`);
    }
  }
}

main();

