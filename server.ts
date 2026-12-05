import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import {
  AspectRatioOption,
  CLIP_FORMAT_OPTIONS,
  ClipFormatId,
  DEMO_STYLE_OPTIONS,
  DemoStyleId,
  DurationOption,
  GeneratedClipPackage,
  MAX_PRODUCT_IMAGES,
  ResolutionOption,
  StoreProductInput,
  VideoQcDimension,
  VideoQcReport,
  clampTextToMaxSeconds,
  computeOverallQcVerdict,
  detectOverclaims,
  ensureMandatoryFidelityClause,
  estimateSpeechSeconds,
  evaluateVideoResolution,
  getSceneCountForDuration,
  sanitizeOverclaims,
} from './src/utils/studioRules.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    const err = new Error('GEMINI_API_KEY is not configured in environment variables.');
    (err as Error & { statusCode?: number }).statusCode = 500;
    throw err;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

interface ImageInputPart {
  data: string;
  mimeType: string;
}

function toInlineImageParts(images: ImageInputPart[]) {
  return images.slice(0, MAX_PRODUCT_IMAGES).map((img) => ({
    inlineData: {
      data: img.data.replace(/^data:[^;]+;base64,/, ''),
      mimeType: img.mimeType || 'image/jpeg',
    },
  }));
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '50mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/studio/analyze-generate', async (req, res) => {
    try {
      const {
        images = [],
        product,
        settings,
      } = req.body as {
        images: ImageInputPart[];
        product: StoreProductInput;
        settings: {
          aspectRatio: AspectRatioOption;
          resolution: ResolutionOption;
          duration: DurationOption;
          clipFormat: ClipFormatId;
          demoStyle: DemoStyleId;
        };
      };

      if (!product?.productName?.trim() && (!images || images.length === 0)) {
        res.status(400).json({ error: 'กรุณาอัปโหลดรูปสินค้าหรือระบุชื่อสินค้าและข้อมูลจากร้านค้า' });
        return;
      }

      const sceneCount = getSceneCountForDuration(settings.duration);
      const formatInfo = CLIP_FORMAT_OPTIONS.find((f) => f.id === settings.clipFormat);
      const demoInfo = DEMO_STYLE_OPTIONS.find((d) => d.id === settings.demoStyle);

      const ai = getGeminiClient();

      const systemInstruction = `คุณคือผู้เชี่ยวชาญด้านคอนเทนต์ TikTok Shop และ Shopee หมวดสกินแคร์ ความงาม และของใช้ในบ้าน
กฎเหล็กที่ต้องปฏิบัติตามอย่างเคร่งครัด:
1. วิเคราะห์รูปทรง สี ขนาด/สัดส่วน ฉลาก โลโก้ ตัวอักษร และเนื้อสัมผัสจากรูปสินค้าที่แนบมาตามความจริงเท่านั้น
2. ห้ามพูดอวดอ้าง แต่งเติม สรรพคุณ หรือคุณสมบัติสินค้าใดๆ นอกเหนือจากข้อมูลที่ร้านค้าระบุ
3. ห้ามยืนยันหรือใช้คำว่า "ตรงปก 100%" หรือ "รับประกันผล 100%" เด็ดขาด
4. ห้ามแต่งราคา ส่วนลด หรือโปรโมชันขึ้นมาเอง หากร้านค้าไม่ได้ระบุไว้ ให้เว้นไม่พูดถึงราคา
5. Hook เปิดคลิปต้องสั้น กระชับ ไม่เกิน 3 วินาที (ไม่เกิน 35 ตัวอักษรไทย) ดึงดูดใจจากจุดเด่นจริงของสินค้า
6. บทพูดต่อฉากต้องไม่เกิน 10 วินาที (ไม่เกิน 115 ตัวอักษรไทยต่อฉาก) กระชับ ได้ใจความ ไม่พูดวนไปวนมา
7. โครงสร้างบทพูดต้อง "เปิดบทพูดด้วยลบ (ปัญหาที่คนดูเจอจริง)" และ "ปิดจบด้วยบวก (ข้อดีตามจริงจากข้อมูลร้าน)"
8. สร้างบทพากย์แบบ ASMR โดยเฉพาะแยกอีกชุดเพื่อให้ผู้ใช้คัดลอกไปลงเสียงในแอปตัดต่อ (เช่น CapCut) ได้ทันที
9. สร้าง Prompt สำหรับ AI Video Generator ทีละฉาก (จำนวน ${sceneCount} ฉากพอดี) โดยระบุสัดส่วน ${settings.aspectRatio} ความละเอียด ${settings.resolution} สไตล์ ${formatInfo?.label ?? settings.clipFormat} และท่าสาธิต ${demoInfo?.label ?? settings.demoStyle}
10. ในทุก Prompt ของทุกฉากต้องระบุข้อกำหนดบังคับไว้ชัดเจน: "ให้คงรูปทรง ฉลาก โลโก้ สี ขนาด เนื้อสัมผัส และตัวอักษรของสินค้าตามจริงให้เห็นเด่นชัด และห้ามแต่งเติมหรือเปลี่ยนแปลงตัวสินค้าเด็ดขาด"
11. สร้างแคปชั่นและแฮชแท็กสั้นกระชับ ใช้เฉพาะข้อมูลร้านค้า ไม่กล่าวอ้างเกินจริง ไม่รับประกันผล ไม่แจ้งราคา/ส่วนลดเองถ้าไม่ได้รับข้อมูล`;

      const userPrompt = `ข้อมูลจากร้านค้า:
- ชื่อสินค้า: ${product.productName || 'อ้างอิงตามภาพสินค้า'}
- หมวดหมู่: ${product.category}
- จุดเด่นและคุณสมบัติที่ร้านระบุ: ${product.storeHighlights || 'โปรดอ้างอิงเฉพาะที่มองเห็นบนบรรจุภัณฑ์ในภาพเท่านั้น'}
- ราคา/โปรโมชันจากร้าน: ${product.storePriceOrPromo ? product.storePriceOrPromo : 'ไม่ได้ระบุ (ห้ามใส่ราคาหรือส่วนลดเอง)'}
- กลุ่มเป้าหมาย: ${product.targetAudience || 'ผู้ใช้งานทั่วไป'}
- ตั้งค่าคลิป: อัตราส่วน ${settings.aspectRatio}, ความละเอียด ${settings.resolution}, ความยาวรวม ${settings.duration} วินาที (${sceneCount} ฉาก), รูปแบบคลิป ${formatInfo?.label}, สไตล์สาธิต ${demoInfo?.label} (${demoInfo?.actionHint})

จำนวนรูปสินค้าที่แนบมา: ${images.length} รูป โปรดวิเคราะห์ทุกมุมเพื่อความแม่นยำสูงสุด`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: {
          parts: [...toInlineImageParts(images), { text: userPrompt }],
        },
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              anatomy: {
                type: Type.OBJECT,
                properties: {
                  shapeAndStructure: { type: Type.STRING },
                  colorsAndFinish: { type: Type.STRING },
                  estimatedSizeAndProportion: { type: Type.STRING },
                  labelAndLogoDetails: { type: Type.STRING },
                  visibleTextOnPackaging: { type: Type.STRING },
                  textureOrMaterial: { type: Type.STRING },
                  verifiedFactsSummary: { type: Type.STRING },
                },
                required: [
                  'shapeAndStructure',
                  'colorsAndFinish',
                  'estimatedSizeAndProportion',
                  'labelAndLogoDetails',
                  'visibleTextOnPackaging',
                  'textureOrMaterial',
                  'verifiedFactsSummary',
                ],
              },
              hook3Sec: { type: Type.STRING },
              scenes: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    sceneNumber: { type: Type.INTEGER },
                    spokenScript: { type: Type.STRING },
                    voiceoverDeliveryNote: { type: Type.STRING },
                    asmrAudioCue: { type: Type.STRING },
                    videoPrompt: { type: Type.STRING },
                  },
                  required: [
                    'sceneNumber',
                    'spokenScript',
                    'voiceoverDeliveryNote',
                    'asmrAudioCue',
                    'videoPrompt',
                  ],
                },
              },
              asmrScriptFull: { type: Type.STRING },
              caption: { type: Type.STRING },
              hashtags: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: ['anatomy', 'hook3Sec', 'scenes', 'asmrScriptFull', 'caption', 'hashtags'],
          },
        },
      });

      const rawText = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawText) as {
        anatomy: GeneratedClipPackage['anatomy'];
        hook3Sec: string;
        scenes: {
          sceneNumber: number;
          spokenScript: string;
          voiceoverDeliveryNote: string;
          asmrAudioCue: string;
          videoPrompt: string;
        }[];
        asmrScriptFull: string;
        caption: string;
        hashtags: string[];
      };

      const warnings: string[] = [];
      const cleanHook = clampTextToMaxSeconds(sanitizeOverclaims(parsed.hook3Sec || ''), 3);
      warnings.push(...detectOverclaims(parsed.hook3Sec || ''));

      const normalizedScenes = (parsed.scenes || []).slice(0, sceneCount).map((sc, idx) => {
        warnings.push(...detectOverclaims(sc.spokenScript || ''));
        const cleanSpoken = clampTextToMaxSeconds(sanitizeOverclaims(sc.spokenScript || ''), 10);
        return {
          sceneNumber: idx + 1,
          durationSec: 10,
          spokenScript: cleanSpoken,
          estimatedSpeechSec: estimateSpeechSeconds(cleanSpoken),
          voiceoverDeliveryNote: sc.voiceoverDeliveryNote || 'โทนเสียงธรรมชาติ ชัดเจน ไม่เร่งเกินไป',
          asmrAudioCue: sc.asmrAudioCue || 'เสียงเปิดฝา/หยด/วางสินค้าบนพื้นผิวอย่างนุ่มนวล',
          videoPrompt: ensureMandatoryFidelityClause(sc.videoPrompt || ''),
        };
      });

      const result: GeneratedClipPackage = {
        anatomy: parsed.anatomy,
        hook3Sec: cleanHook,
        estimatedHookSec: estimateSpeechSeconds(cleanHook),
        scenes: normalizedScenes,
        asmrScriptFull: sanitizeOverclaims(parsed.asmrScriptFull || ''),
        caption: sanitizeOverclaims(parsed.caption || ''),
        hashtags: (parsed.hashtags || []).slice(0, 8).map((tag) => (tag.startsWith('#') ? tag : `#${tag}`)),
        guardrailWarnings: Array.from(new Set(warnings)),
      };

      res.json(result);
    } catch (error) {
      const err = error as Error & { statusCode?: number; status?: number };
      console.error('Error in /api/studio/analyze-generate:', err);
      res.status(err.statusCode || err.status || 500).json({
        error: err.message || 'ไม่สามารถวิเคราะห์สินค้าและสร้างคอนเทนต์ได้ในขณะนี้',
      });
    }
  });

  app.post('/api/studio/verify-video', async (req, res) => {
    try {
      const {
        referenceImages = [],
        videoFrames = [],
        videoMeta,
        product,
      } = req.body as {
        referenceImages: ImageInputPart[];
        videoFrames: { data: string; mimeType: string; timestampSec: number }[];
        videoMeta: { width: number; height: number; durationSec: number };
        product: StoreProductInput;
      };

      if (!videoFrames || videoFrames.length === 0) {
        res.status(400).json({ error: 'ไม่พบเฟรมภาพจากคลิปวิดีโอ กรุณาลองอัปโหลดคลิปใหม่อีกครั้ง' });
        return;
      }

      const resolutionEval = evaluateVideoResolution(videoMeta?.width || 0, videoMeta?.height || 0);
      const ai = getGeminiClient();

      const prompt = `คุณคือผู้ตรวจสอบคุณภาพคลิปวิดีโอโฆษณาสินค้า (QC Inspector) สำหรับ TikTok Shop และ Shopee
ภารกิจ: เปรียบเทียบภาพอ้างอิงสินค้าต้นฉบับ (กลุ่มภาพแรก ${referenceImages.length} รูป) กับเฟรมภาพจากคลิปวิดีโอที่สร้างเสร็จแล้ว (กลุ่มภาพถัดมา ${videoFrames.length} เฟรม)
ชื่อสินค้า: ${product?.productName || 'ไม่ระบุ'}
ข้อมูลสินค้าจากร้าน: ${product?.storeHighlights || 'อ้างอิงจากภาพต้นฉบับ'}

ตรวจสอบความตรงปกครบทั้ง 6 มิติอย่างเข้มงวด:
1. shape: รูปทรงและโครงสร้างขวด/กล่อง/ชิ้นสินค้า
2. color: สีสันและโทนของบรรจุภัณฑ์/เนื้อสินค้า
3. size: ขนาดและสัดส่วนเทียบกับมือหรือฉาก
4. label: รูปแบบฉลากและตำแหน่งการติดฉลาก
5. logo: โลโก้แบรนด์ ไม่บิดเบี้ยวหรือเปลี่ยนแบบ
6. text: ตัวอักษรบนสินค้า อ่านได้ถูกต้อง ไม่เพี้ยนเป็นภาษาต่างดาว

หมายเหตุ: หากไม่มีภาพอ้างอิงต้นฉบับแนบมา ให้ประเมินความสมจริง ความคมชัด และความสม่ำเสมอของรูปทรง/ฉลาก/โลโก้/ตัวอักษรข้ามเฟรมในคลิปวิดีโอ พร้อมแจ้งจุดที่ควรระวัง
ห้ามยืนยันคำว่า "ตรงปก 100%" ให้ใช้คำว่า "ผ่านเกณฑ์" หรือ "ไม่ผ่านเกณฑ์" พร้อมระบุข้อแก้ไขชัดเจนเป็นภาษาไทย`;

      const parts = [
        ...toInlineImageParts(referenceImages),
        ...videoFrames.slice(0, 6).map((f) => ({
          inlineData: {
            data: f.data.replace(/^data:[^;]+;base64,/, ''),
            mimeType: f.mimeType || 'image/jpeg',
          },
        })),
        { text: prompt },
      ];

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: { parts },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              dimensions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    key: { type: Type.STRING },
                    label: { type: Type.STRING },
                    passed: { type: Type.BOOLEAN },
                    note: { type: Type.STRING },
                  },
                  required: ['key', 'label', 'passed', 'note'],
                },
              },
              summary: { type: Type.STRING },
              fixRecommendations: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: ['dimensions', 'summary', 'fixRecommendations'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim()) as {
        dimensions: VideoQcDimension[];
        summary: string;
        fixRecommendations: string[];
      };

      const resolutionDim: VideoQcDimension = {
        key: 'resolution',
        label: 'ความละเอียดวิดีโอ (เกณฑ์ >= 720p / 1080p)',
        passed: resolutionEval.passed,
        note: resolutionEval.note,
      };

      const visualDims = (parsed.dimensions || []).slice(0, 6);
      const allDimensions = [resolutionDim, ...visualDims];
      const overallPassed = computeOverallQcVerdict(resolutionEval.passed, visualDims);

      const report: VideoQcReport = {
        overallPassed,
        resolutionPassed: resolutionEval.passed,
        detectedResolutionLabel: resolutionEval.label,
        width: videoMeta?.width || 0,
        height: videoMeta?.height || 0,
        durationSec: Number((videoMeta?.durationSec || 0).toFixed(1)),
        dimensions: allDimensions,
        summary: sanitizeOverclaims(parsed.summary || ''),
        fixRecommendations: (parsed.fixRecommendations || []).map((r) => sanitizeOverclaims(r)),
      };

      res.json(report);
    } catch (error) {
      const err = error as Error & { statusCode?: number; status?: number };
      console.error('Error in /api/studio/verify-video:', err);
      res.status(err.statusCode || err.status || 500).json({
        error: err.message || 'ไม่สามารถตรวจสอบคลิปวิดีโอได้ในขณะนี้',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Atelier K server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
