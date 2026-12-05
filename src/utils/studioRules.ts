export type AspectRatioOption = '9:16' | '1:1' | '16:9' | '4:5';
export type ResolutionOption = '720p' | '1080p';
export type DurationOption = 10 | 20;

export type ClipFormatId =
  | 'ugc_minimal'
  | 'desk_review'
  | 'mirror_review'
  | 'unboxing'
  | 'talking_camera'
  | 'asmr_voiceover';

export type ProductCategory = 'skincare' | 'beauty' | 'home';

export type DemoStyleId =
  | 'skincare_dropper'
  | 'skincare_texture_swatch'
  | 'skincare_morning_routine'
  | 'beauty_color_swatch'
  | 'beauty_mirror_apply'
  | 'beauty_closeup_finish'
  | 'home_unbox_setup'
  | 'home_daily_demo'
  | 'home_cozy_corner';

export interface StoreProductInput {
  productName: string;
  category: ProductCategory;
  storeHighlights: string;
  storePriceOrPromo: string;
  targetAudience: string;
}

export interface ProductAnatomy {
  shapeAndStructure: string;
  colorsAndFinish: string;
  estimatedSizeAndProportion: string;
  labelAndLogoDetails: string;
  visibleTextOnPackaging: string;
  textureOrMaterial: string;
  verifiedFactsSummary: string;
}

export interface SceneOutput {
  sceneNumber: number;
  durationSec: number;
  spokenScript: string;
  estimatedSpeechSec: number;
  voiceoverDeliveryNote: string;
  asmrAudioCue: string;
  videoPrompt: string;
}

export interface GeneratedClipPackage {
  anatomy: ProductAnatomy;
  hook3Sec: string;
  estimatedHookSec: number;
  scenes: SceneOutput[];
  asmrScriptFull: string;
  caption: string;
  hashtags: string[];
  guardrailWarnings: string[];
}

export interface PresenterConfig {
  gender: 'female' | 'male';
  age: number;
  skinTone: 'fair_dewy_glow' | 'bright_porcelain_glow' | 'natural_radiant_clear';
  outfitStyle: string;
  poseWithProduct: string;
  lightingMood: string;
  aspectRatio: AspectRatioOption;
  customEdit: string;
}

export interface PostPhotoStyle {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  aspectRatio: '4:5' | '1:1';
  bestFor: string;
  basePrompt: string;
}

export interface VideoQcDimension {
  key: 'resolution' | 'shape' | 'color' | 'size' | 'label' | 'logo' | 'text';
  label: string;
  passed: boolean;
  note: string;
}

export interface VideoQcReport {
  overallPassed: boolean;
  resolutionPassed: boolean;
  detectedResolutionLabel: string;
  width: number;
  height: number;
  durationSec: number;
  dimensions: VideoQcDimension[];
  summary: string;
  fixRecommendations: string[];
}

export const MAX_PRODUCT_IMAGES = 6;
export const DEFAULT_FREE_APL_CODE = 'APL-FREE-STUDIO';
export const APL_STORAGE_KEY = 'atelier_k_apl_pass_v1';

export const MANDATORY_FIDELITY_CLAUSE =
  'ข้อกำหนดบังคับ: ให้คงรูปทรง ฉลาก โลโก้ สี ขนาด เนื้อสัมผัส และตัวอักษรของสินค้าตามจริงให้เห็นเด่นชัด และห้ามแต่งเติมหรือเปลี่ยนแปลงตัวสินค้าเด็ดขาด';

export const ASPECT_RATIO_OPTIONS: { value: AspectRatioOption; label: string; hint: string }[] = [
  { value: '9:16', label: '9:16 แนวตั้ง', hint: 'TikTok Shop / Shopee Video' },
  { value: '1:1', label: '1:1 จัตุรัส', hint: 'Shopee Feed / โพสต์สี่เหลี่ยม' },
  { value: '16:9', label: '16:9 แนวนอน', hint: 'รีวิวแนวนอน / หน้าสินค้า' },
  { value: '4:5', label: '4:5 แนวตั้งฟีด', hint: 'ภาพโพสต์ขาย / รีวิวฟีด' },
];

export const RESOLUTION_OPTIONS: { value: ResolutionOption; label: string; minShortSide: number }[] = [
  { value: '720p', label: '720p HD', minShortSide: 720 },
  { value: '1080p', label: '1080p Full HD', minShortSide: 1080 },
];

export const DURATION_OPTIONS: { value: DurationOption; label: string; scenes: number }[] = [
  { value: 10, label: '10 วินาที = 1 ฉาก', scenes: 1 },
  { value: 20, label: '20 วินาที = 2 ฉาก', scenes: 2 },
];

export const CLIP_FORMAT_OPTIONS: { id: ClipFormatId; label: string; description: string }[] = [
  { id: 'ugc_minimal', label: 'UGC มินิมอล', description: 'แสงธรรมชาติ ถ่ายเองสไตล์คนใช้จริง' },
  { id: 'desk_review', label: 'รีวิวบนโต๊ะ', description: 'จัดวางสินค้าบนโต๊ะไม้/หินอ่อน มุมใกล้' },
  { id: 'mirror_review', label: 'รีวิวหน้ากระจก', description: 'หน้ากระจกห้องน้ำหรือโต๊ะเครื่องแป้ง' },
  { id: 'unboxing', label: 'แกะกล่องสินค้า', description: 'เปิดกล่องหยิบสินค้า โชว์แพ็กเกจชัด' },
  { id: 'talking_camera', label: 'พูดกับกล้อง', description: 'พรีเซนเตอร์สบตากล้อง ถือสินค้าข้างใบหน้า' },
  { id: 'asmr_voiceover', label: 'ASMR + พากย์เสียง', description: 'เน้นเสียงสัมผัสจริง + ช่องลงเสียงพากย์' },
];

export const DEMO_STYLE_OPTIONS: {
  id: DemoStyleId;
  category: ProductCategory;
  label: string;
  actionHint: string;
}[] = [
  {
    id: 'skincare_dropper',
    category: 'skincare',
    label: 'สกินแคร์: หยด/กดเนื้อผลิตภัณฑ์ชัดๆ',
    actionHint: 'โคลสอัพหยดเซรั่มหรือบีบครีมลงหลังมือให้เห็นเนื้อสัมผัสจริง',
  },
  {
    id: 'skincare_texture_swatch',
    category: 'skincare',
    label: 'สกินแคร์: เกลี่ยเนื้อบนผิวหน้า/หลังมือ',
    actionHint: 'ปาดเกลี่ยเนื้อสกินแคร์ช้าๆ โชว์ความซึมไวและความชุ่มชื้นจริง',
  },
  {
    id: 'skincare_morning_routine',
    category: 'skincare',
    label: 'สกินแคร์: ขั้นตอนดูแลผิวหน้ากระจก',
    actionHint: 'หยิบขวดจากชั้นวาง ทาในรูทีนประจำวันอย่างเป็นธรรมชาติ',
  },
  {
    id: 'beauty_color_swatch',
    category: 'beauty',
    label: 'บิวตี้/เมคอัพ: สวอทช์สีจริงบนแขน/ริมฝีปาก',
    actionHint: 'ปาดสีบนท้องแขนใต้แสงธรรมชาติ ไม่ปรับสีเกินจริง',
  },
  {
    id: 'beauty_mirror_apply',
    category: 'beauty',
    label: 'บิวตี้/เมคอัพ: ทาโชว์หน้ากระจกแสงธรรมชาติ',
    actionHint: 'ถือสินค้าคู่ใบหน้าและแตะทาอย่างเบามือให้เห็นแพ็กเกจชัดเจน',
  },
  {
    id: 'beauty_closeup_finish',
    category: 'beauty',
    label: 'บิวตี้/เมคอัพ: โคลสอัพฟินิชลุคและแพ็กเกจ',
    actionHint: 'หมุนโชว์ตัวแท่ง/ตลับและฟินิชผิวหลังลงผลิตภัณฑ์',
  },
  {
    id: 'home_unbox_setup',
    category: 'home',
    label: 'ของใช้ในบ้าน: แกะกล่องประกอบและจัดวาง',
    actionHint: 'แกะกล่องหยิบชิ้นส่วนและวางเข้ามุมห้องตามขนาดจริง',
  },
  {
    id: 'home_daily_demo',
    category: 'home',
    label: 'ของใช้ในบ้าน: สาธิตการใช้งานจริงในบ้าน',
    actionHint: 'กดใช้งาน/เปิดฝา/ทดลองประสิทธิภาพจริงตามคู่มือร้าน',
  },
  {
    id: 'home_cozy_corner',
    category: 'home',
    label: 'ของใช้ในบ้าน: จัดมุมห้องมินิมอลแสงแดดอ่อน',
    actionHint: 'แพนกล้องช้าๆ รอบมุมโต๊ะหรือห้องนั่งเล่นที่วางสินค้าจริง',
  },
];

export const BANNED_OVERCLAIM_PATTERNS: { pattern: RegExp; reason: string }[] = [
  { pattern: /ตรงปก\s*100\s*%/gi, reason: 'ห้ามยืนยันคำว่า "ตรงปก 100%"' },
  { pattern: /รับประกันผล\s*100\s*%/gi, reason: 'ห้ามรับประกันผล 100%' },
  { pattern: /การันตีผลลัพธ์/gi, reason: 'ห้ามการันตีผลลัพธ์เกินจริง' },
  { pattern: /หายขาด/gi, reason: 'ห้ามกล่าวอ้างสรรพคุณรักษาหายขาด' },
  { pattern: /ขาวถาวร/gi, reason: 'ห้ามอวดอ้างขาวถาวรเกินจริง' },
  { pattern: /เห็นผลทันทีใน\s*1\s*วัน/gi, reason: 'ห้ามอวดอ้างเห็นผลทันทีเกินจริง' },
  { pattern: /ดีที่สุดในโลก/gi, reason: 'ห้ามกล่าวอ้างเกินจริง' },
];

export const POST_PHOTO_TEXT_OVERLAY_RULE =
  'ข้อความบนภาพ: ใส่ข้อความภาษาไทย เน้นจุดเด่นของสินค้า ลายมือเป็นธรรมชาติ ข้อความต่อช่อง อ่านง่าย สะกดถูกต้อง สีข้อความเข้ากับสินค้า ไม่บดบังตัวสินค้า และไม่ใส่ข้อความมากเกินไป';

export const POST_PHOTO_STYLES: PostPhotoStyle[] = [
  {
    id: 1,
    slug: 'cozy-lifestyle',
    title: '1. Cozy Lifestyle Review',
    subtitle: 'อบอุ่น มินิมอล แสงธรรมชาติ เหมาะกับสกินแคร์ เครื่องสำอาง และของใช้ในบ้าน',
    aspectRatio: '4:5',
    bestFor: 'สกินแคร์ · เครื่องสำอาง · ของใช้ในบ้าน',
    basePrompt: `คุณคือ Professional Product Photographer
สร้างภาพรีวิวสินค้าจากภาพอ้างอิงที่แนบมา โดยรักษารูปร่าง สี โลโก้ ฉลาก และรายละเอียดสินค้าต้นฉบับให้เหมือนจริง 100%

จัดวางสินค้าในฉาก Cozy Lifestyle บนโต๊ะไม้สีอ่อน มีแสงแดดธรรมชาติส่องผ่านหน้าต่าง เงาสวยงาม มีพร็อพตกแต่งที่เข้ากับสินค้า

ถ่ายภาพแบบ Commercial Product Photography เน้นความอบอุ่น สะอาด หรูหรา และน่าใช้งาน ภาพสมจริงระดับ 4K อัตราส่วน 4:5

${POST_PHOTO_TEXT_OVERLAY_RULE}`,
  },
  {
    id: 2,
    slug: 'luxury-premium',
    title: '2. Luxury Premium Review',
    subtitle: 'หรูหรา พรีเมียม เหมาะกับน้ำหอม นาฬิกา เครื่องประดับ และสินค้าแบรนด์',
    aspectRatio: '4:5',
    bestFor: 'น้ำหอม · สกินแคร์พรีเมียม · สินค้าแบรนด์',
    basePrompt: `สร้างภาพโฆษณารีวิวสินค้าระดับ Luxury Premium โดยใช้สินค้าจากภาพอ้างอิงเป็นจุดเด่นหลัก รักษารายละเอียดสินค้าเดิมทุกประการ

จัดวางบนแท่นโชว์สีดำหรือหินอ่อน มีแสงไฟสีทองส่องกระทบสินค้า ฉากหลังมืดหรูหรา มีมิติและเงาสะท้อนอย่างสวยงาม

สไตล์โฆษณาแบรนด์ระดับโลก ภาพถ่ายสมจริง รายละเอียดคมชัดระดับ 8K อัตราส่วน 4:5

${POST_PHOTO_TEXT_OVERLAY_RULE}`,
  },
  {
    id: 3,
    slug: 'minimal-clean',
    title: '3. Minimal Clean Review',
    subtitle: 'เรียบง่าย สะอาดตา เหมาะกับสินค้าทุกประเภท',
    aspectRatio: '4:5',
    bestFor: 'สินค้าทุกประเภท · หน้าปก Shopee / TikTok',
    basePrompt: `สร้างภาพรีวิวสินค้าแนว Minimal Clean Design โดยใช้ภาพสินค้าที่แนบเป็นต้นแบบ

วางสินค้าไว้ตรงกลางฉากหลังสีขาวครีม มีแท่นวางทรงเรขาคณิต แสงสตูดิโอนุ่ม ๆ เงาตกกระทบอย่างเป็นธรรมชาติ

จัดองค์ประกอบให้ดูสะอาด พรีเมียม เรียบง่าย แต่ดึงดูดสายตา สินค้าต้องโดดเด่นที่สุด

รักษาสี รูปทรง โลโก้ และฉลากสินค้าเหมือนต้นฉบับ ภาพสมจริงระดับมืออาชีพ อัตราส่วน 4:5

${POST_PHOTO_TEXT_OVERLAY_RULE}`,
  },
  {
    id: 4,
    slug: '3d-pixar',
    title: '4. 3D Pixar Product Review',
    subtitle: 'น่ารัก สีสันสดใส เหมาะกับสินค้าไลฟ์สไตล์และสินค้าสำหรับวัยรุ่น',
    aspectRatio: '4:5',
    bestFor: 'สินค้าไลฟ์สไตล์ · ของใช้ในบ้าน · วัยรุ่น',
    basePrompt: `สร้างภาพโฆษณาสินค้าสไตล์ 3D Pixar Animation

นำสินค้าจากภาพอ้างอิงมาสร้างเป็นฉากโฆษณาสามมิติสุดน่ารัก โดยสินค้าต้องยังคงรูปร่าง สี โลโก้ และรายละเอียดเดิม

เพิ่มตัวละครจิ๋ว 3D กำลังถือสินค้า ใช้งานสินค้า หรือยืนอยู่รอบสินค้าอย่างสนุกสนาน

ใช้สีสันสดใส แสงสวย ฉากหลังแฟนตาซี รายละเอียดคมชัดระดับ 3D Render อัตราส่วน 4:5

${POST_PHOTO_TEXT_OVERLAY_RULE}`,
  },
  {
    id: 5,
    slug: 'flat-lay',
    title: '5. Flat Lay Review',
    subtitle: 'ถ่ายจากมุมบน จัดพร็อพสวย เหมาะกับเครื่องสำอาง เสื้อผ้า และอาหาร',
    aspectRatio: '4:5',
    bestFor: 'เครื่องสำอาง · สกินแคร์เซต · ของแต่งบ้าน',
    basePrompt: `สร้างภาพรีวิวสินค้าแบบ Flat Lay Photography โดยถ่ายจากมุมสูง 90 องศา

วางสินค้าจากภาพอ้างอิงเป็นจุดศูนย์กลาง จัดองค์ประกอบรอบสินค้าอย่างมีศิลปะ ใช้พร็อพที่เข้ากับประเภทสินค้า เช่น ดอกไม้ ผ้า หนังสือ เครื่องประดับ หรือวัตถุดิบธรรมชาติ

ใช้โทนสีที่กลมกลืน แสงธรรมชาติ เงานุ่ม ๆ องค์ประกอบแบบนิตยสารไลฟ์สไตล์

รักษารายละเอียดสินค้าต้นฉบับอย่างแม่นยำ ภาพถ่ายสมจริงระดับ 4K อัตราส่วน 4:5

${POST_PHOTO_TEXT_OVERLAY_RULE}`,
  },
  {
    id: 6,
    slug: 'before-after',
    title: '6. Before & After Review',
    subtitle: 'เปรียบเทียบก่อนและหลัง เหมาะกับผลิตภัณฑ์ทำความสะอาดและสินค้าดูแลผิว',
    aspectRatio: '4:5',
    bestFor: 'ผลิตภัณฑ์ทำความสะอาด · สกินแคร์ดูแลผิว',
    basePrompt: `สร้างภาพรีวิวสินค้าแบบ Before & After แบ่งพื้นที่ภาพออกเป็น 2 ฝั่งอย่างชัดเจน

ฝั่งซ้ายแสดงสภาพก่อนใช้งาน ฝั่งขวาแสดงสภาพหลังใช้งาน โดยอ้างอิงผลลัพธ์จริงที่ผู้ใช้ให้มาเท่านั้น ห้ามสร้างผลลัพธ์เกินจริง

วางสินค้าจากภาพอ้างอิงไว้บริเวณกึ่งกลางด้านล่าง รักษารูปร่างและรายละเอียดสินค้าเหมือนต้นฉบับ

ใช้แสงและสีแบบภาพโฆษณามืออาชีพ อัตราส่วน 4:5

${POST_PHOTO_TEXT_OVERLAY_RULE}`,
  },
  {
    id: 7,
    slug: 'human-model',
    title: '7. Human Model รีวิวสินค้า',
    subtitle: 'มีนางแบบหรือนายแบบถือสินค้า เหมาะกับแฟชั่น สกินแคร์ และเครื่องสำอาง',
    aspectRatio: '4:5',
    bestFor: 'สกินแคร์ · เครื่องสำอาง · ของใช้ส่วนตัว',
    basePrompt: `สร้างภาพรีวิวสินค้าโดยมีนายแบบหรือนางแบบเป็นพรีเซนเตอร์

ใช้สินค้าจากภาพอ้างอิงเป็นสินค้าหลัก ให้ตัวแบบถือสินค้า ใช้งานสินค้า หรือแสดงท่าทางแนะนำสินค้าอย่างเป็นธรรมชาติ

เลือกบุคลิก เสื้อผ้า และฉากหลังให้เหมาะสมกับประเภทสินค้า

จัดแสงแบบ Commercial Lifestyle Photography ใบหน้าและมือสมจริง สินค้าคมชัด ไม่บิดเบี้ยว ไม่เปลี่ยนโลโก้หรือฉลาก

ภาพโฆษณาคุณภาพสูง อัตราส่วน 4:5

${POST_PHOTO_TEXT_OVERLAY_RULE}`,
  },
  {
    id: 8,
    slug: 'nature-organic',
    title: '8. Nature Organic Review',
    subtitle: 'ธรรมชาติ สดชื่น เหมาะกับสินค้าเกษตร กาแฟ สมุนไพร และผลิตภัณฑ์ออร์แกนิก',
    aspectRatio: '4:5',
    bestFor: 'สกินแคร์สมุนไพร · ออร์แกนิก · ก้านไม้หอม',
    basePrompt: `สร้างภาพรีวิวสินค้าแนว Nature Organic Photography

ใช้สินค้าจากภาพอ้างอิงเป็นจุดเด่น จัดวางท่ามกลางใบไม้ ดอกไม้ วัตถุดิบธรรมชาติ หิน และไม้

ใช้แสงแดดอ่อน ๆ ให้ความรู้สึกสดชื่น สะอาด และเป็นธรรมชาติ

เลือกองค์ประกอบที่สัมพันธ์กับประเภทสินค้าโดยอัตโนมัติ

เน้นรายละเอียดพื้นผิวของสินค้าอย่างสมจริง ภาพระดับโฆษณามืออาชีพ อัตราส่วน 4:5

${POST_PHOTO_TEXT_OVERLAY_RULE}`,
  },
  {
    id: 9,
    slug: 'product-infographic',
    title: '9. Product Infographic Review',
    subtitle: 'มีจุดเด่นสินค้าและข้อมูลประกอบ เหมาะกับการขายออนไลน์',
    aspectRatio: '4:5',
    bestFor: 'รูปหน้าร้าน Shopee · รายละเอียดจุดเด่น',
    basePrompt: `คุณคือ Art Director และ Graphic Designer มืออาชีพ

สร้างภาพ Infographic รีวิวสินค้าจากภาพอ้างอิงที่แนบมา

วางสินค้าเป็นภาพหลักขนาดใหญ่ พร้อมออกแบบพื้นที่นำเสนอจุดเด่นสินค้า 3-4 ข้อ ใช้ไอคอนประกอบ เส้นเชื่อม และกราฟิกที่สวยงาม

วิเคราะห์เฉพาะข้อมูลที่มองเห็นหรือได้รับจากผู้ใช้ ห้ามแต่งสรรพคุณ ราคา หรือคุณสมบัติขึ้นเอง

รักษาสินค้าต้นฉบับให้เหมือนจริง อัตราส่วน 4:5

${POST_PHOTO_TEXT_OVERLAY_RULE}`,
  },
  {
    id: 10,
    slug: 'five-panel-storytelling',
    title: '10. 5 ช่อง Storytelling Product Review',
    subtitle: 'ภาพรีวิว 5 ช่อง เล่าเรื่องตั้งแต่เปิดกล่องจนถึงใช้งาน เหมาะกับโพสต์ Facebook และ TikTok',
    aspectRatio: '4:5',
    bestFor: 'โพสต์ Facebook · TikTok Photo Carousel',
    basePrompt: `สร้างภาพโฆษณารีวิวสินค้าแบบ 5 ช่อง (5-Panel Product Storytelling Collage)

ใช้ภาพสินค้าอ้างอิงเป็นต้นแบบหลัก รักษารูปทรง สี โลโก้ และรายละเอียดสินค้าให้เหมือนเดิมทุกช่อง

แบ่งภาพออกเป็น 5 ฉาก ได้แก่

1. Hero Shot ภาพสินค้าแบบเต็ม ๆ สวยงามโดดเด่น
2. Unboxing ฉากเปิดกล่องหรือหยิบสินค้าออกมา
3. Detail Shot ภาพระยะใกล้แสดงรายละเอียดสินค้า
4. Lifestyle Shot ฉากกำลังใช้งานสินค้าจริง
5. Final Review ภาพสินค้าจัดวางอย่างสวยงามพร้อมพร็อพประกอบ

แต่ละช่องมีองค์ประกอบแตกต่างกัน แต่ต้องเป็นสินค้าเดียวกันและโทนภาพต่อเนื่องกัน

ใช้แสงแบบ Cinematic Commercial Photography สมจริงระดับ 4K

จัดเลย์เอาต์แบบนิตยสารมืออาชีพ อัตราส่วนภาพ 4:5

${POST_PHOTO_TEXT_OVERLAY_RULE}`,
  },
  {
    id: 11,
    slug: 'korean-japanese-4panel',
    title: '11. มินิมอล เกาหลี-ญี่ปุ่น 4 ช่องไร้เส้นคั่น',
    subtitle: 'ภาพถ่ายสมจริง อัตราส่วน 1:1 แบ่ง 4 ช่องไร้เส้นแบ่ง พร้อมลายมือภาษาไทยสั้นๆ',
    aspectRatio: '1:1',
    bestFor: 'Shopee / Instagram / ปกอัลบั้มสี่เหลี่ยม 1:1',
    basePrompt: `ใช้ภาพอ้างอิงสินค้าเป็นต้นฉบับหลัก สร้างภาพรีวิวสินค้า สไตล์มินิมอล เกาหลี ญี่ปุ่นแบบภาพถ่ายสมจริง อัตราส่วน 1:1 แบ่งองค์ประกอบเป็น 4 ช่องเท่าๆ กันแบบไร้เส้นคั่น แต่ละช่องเป็นภาพคนละมุม ได้แก่

1. ภาพสินค้าเต็มชิ้น ดึงดูดสายตา
2. ภาพระยะใกล้ แสดงวัสดุและรายละเอียดจริง
3. ภาพสินค้าในบริบทการใช้งานจริง โดยไม่มีคนหรือมือ
4. ภาพจัดวางสินค้าอย่างสวยงาม เหมาะสำหรับโพสต์ขายออนไลน์

${POST_PHOTO_TEXT_OVERLAY_RULE}

สไตล์ภาพ: Realistic Photography, Natural Lighting, Authentic Everyday Lifestyle, High Detail, Realistic Texture, Clean Composition, Commercial Product Photography, Korean-Japanese minimalist aesthetic

ข้อกำหนดสำคัญ: รักษารูปทรง สี โลโก้ ฉลาก บรรจุภัณฑ์ และรายละเอียดของสินค้าตามภาพอ้างอิง ห้ามเปลี่ยนดีไซน์ ห้ามเพิ่มอุปกรณ์ที่ไม่มีจริง ห้ามสร้างคำกล่าวอ้างสรรพคุณเกินจริง ไม่มีลายน้ำ ไม่มีข้อความภาษาอังกฤษที่ไม่จำเป็น ไม่มีคน ไม่มีตัวละคร และไม่มีเส้นแบ่งระหว่างช่อง`,
  },
];

export function getSceneCountForDuration(duration: DurationOption): number {
  return duration === 20 ? 2 : 1;
}

/**
 * Estimates spoken Thai/mixed script duration in seconds (~12 characters or ~3.2 Thai words per second at natural TikTok UGC pace).
 */
export function estimateSpeechSeconds(text: string): number {
  const cleaned = text.trim().replace(/\s+/g, ' ');
  if (!cleaned) return 0;
  // Thai script has no spaces between words; average natural voiceover pace is ~12.5 Thai chars/sec.
  const charCount = cleaned.replace(/\s/g, '').length;
  return Number((charCount / 12.5).toFixed(1));
}

export function clampTextToMaxSeconds(text: string, maxSec: number): string {
  const maxChars = Math.floor(maxSec * 12.5);
  const compact = text.trim().replace(/\s+/g, ' ');
  if (compact.replace(/\s/g, '').length <= maxChars) return compact;
  // Trim cleanly by character limit without cutting mid-ASCII word if possible
  let count = 0;
  let result = '';
  for (const ch of compact) {
    if (ch !== ' ') count++;
    if (count > maxChars) break;
    result += ch;
  }
  return result.trim();
}

export function detectOverclaims(text: string): string[] {
  const warnings: string[] = [];
  for (const rule of BANNED_OVERCLAIM_PATTERNS) {
    if (rule.pattern.test(text)) {
      warnings.push(rule.reason);
    }
    rule.pattern.lastIndex = 0;
  }
  return warnings;
}

export function sanitizeOverclaims(text: string): string {
  let out = text;
  for (const rule of BANNED_OVERCLAIM_PATTERNS) {
    out = out.replace(rule.pattern, '');
    rule.pattern.lastIndex = 0;
  }
  return out.replace(/\s{2,}/g, ' ').trim();
}

export function ensureMandatoryFidelityClause(prompt: string): string {
  const trimmed = prompt.trim();
  if (
    trimmed.includes('คงรูปทรง') &&
    trimmed.includes('ฉลาก') &&
    trimmed.includes('โลโก้') &&
    trimmed.includes('ห้ามแต่งเติม')
  ) {
    return trimmed;
  }
  return `${trimmed}\n\n${MANDATORY_FIDELITY_CLAUSE}`;
}

export function buildPresenterPrompt(config: PresenterConfig, productSummary?: string): string {
  const genderThai = config.gender === 'female' ? 'หญิงสาว' : 'ชายหนุ่ม';
  const genderEn = config.gender === 'female' ? '20-year-old Southeast Asian woman' : '20-year-old Southeast Asian man';
  const skinDesc =
    config.skinTone === 'bright_porcelain_glow'
      ? 'ผิวขาวใสฉ่ำโกลว์ออร่า เห็นรูขุมขนธรรมชาติแบบผิวจริง ไม่พลาสติก'
      : config.skinTone === 'natural_radiant_clear'
        ? 'ผิวขาวกระจ่างใสสุขภาพดี มีความโกลว์ฉ่ำน้ำอย่างเป็นธรรมชาติ'
        : 'หน้าขาวใสฉ่ำโกลว์ ผิวพรรณดี ขาวสะอาดตา เห็นผิวหน้าชัดเจน';

  const productLine = productSummary?.trim()
    ? `สินค้าอ้างอิงที่ถือหรือวางคู่พรีเซนเตอร์: ${productSummary.trim()}`
    : 'ถือสินค้าจากภาพอ้างอิงที่แนบมาในมืออย่างเป็นธรรมชาติเพื่อใช้แทนรูปนายแบบ/นางแบบเดิมของทางร้าน';

  const customLine = config.customEdit.trim() ? `\nรายละเอียดเพิ่มเติมที่ปรับแต่งเอง: ${config.customEdit.trim()}` : '';

  return ensureMandatoryFidelityClause(
    `สร้างภาพพรีเซนเตอร์ AI ${genderThai} (${genderEn}) อายุ ${config.age} ปี ${skinDesc} เห็นใบหน้าชัดเจน 100% ดวงตาคมชัดเป็นธรรมชาติ ภาพถ่ายสมจริงเสมือนคนจริง (Photorealistic Human Portrait, 8K, natural skin texture, no AI plastic look)

ท่าทางและการจัดองค์ประกอบ: ${config.poseWithProduct}
ชุดแต่งกาย: ${config.outfitStyle}
การจัดแสงและบรรยากาศ: ${config.lightingMood}
${productLine}
วัตถุประสงค์: ใช้ภาพพรีเซนเตอร์นี้เปลี่ยนแทนรูปนายแบบ/นางแบบของทางร้านเพื่อนำไปสร้างคลิปวิดีโอต่อ
อัตราส่วนภาพ: ${config.aspectRatio}${customLine}`
  );
}

export function buildPostPhotoPrompt(
  style: PostPhotoStyle,
  product: StoreProductInput,
  anatomy: ProductAnatomy | null,
  customNotes: string
): string {
  const realDetails: string[] = [];
  if (product.productName.trim()) {
    realDetails.push(`ชื่อสินค้า: ${product.productName.trim()}`);
  }
  if (anatomy) {
    if (anatomy.shapeAndStructure) realDetails.push(`รูปทรงจริง: ${anatomy.shapeAndStructure}`);
    if (anatomy.colorsAndFinish) realDetails.push(`สีและพื้นผิวจริง: ${anatomy.colorsAndFinish}`);
    if (anatomy.labelAndLogoDetails) realDetails.push(`ฉลากและโลโก้: ${anatomy.labelAndLogoDetails}`);
    if (anatomy.visibleTextOnPackaging) realDetails.push(`ตัวอักษรบนบรรจุภัณฑ์: ${anatomy.visibleTextOnPackaging}`);
  }
  if (product.storeHighlights.trim()) {
    realDetails.push(`คุณสมบัติจริงจากร้าน (ใช้เท่าที่ระบุเท่านั้น): ${product.storeHighlights.trim()}`);
  }
  if (product.storePriceOrPromo.trim()) {
    realDetails.push(`ราคา/โปรโมชันจากร้าน: ${product.storePriceOrPromo.trim()}`);
  } else {
    realDetails.push('ห้ามใส่ราคา โปรโมชัน หรือส่วนลดเองโดยเด็ดขาด');
  }

  const contextBlock =
    realDetails.length > 0 ? `\n\n[ข้อมูลสินค้าอ้างอิงจริงจากร้านค้า]\n- ${realDetails.join('\n- ')}` : '';
  const extraBlock = customNotes.trim() ? `\n\n[คำสั่งปรับแต่งเพิ่มเติม]\n${customNotes.trim()}` : '';

  return ensureMandatoryFidelityClause(`${style.basePrompt}${contextBlock}${extraBlock}`);
}

export function evaluateVideoResolution(width: number, height: number): {
  passed: boolean;
  label: string;
  note: string;
} {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return {
      passed: false,
      label: 'ไม่ทราบความละเอียด',
      note: 'ไม่สามารถอ่านความกว้างและความสูงของไฟล์วิดีโอได้',
    };
  }
  const shortSide = Math.min(width, height);
  const longSide = Math.max(width, height);

  if (shortSide >= 1080) {
    return {
      passed: true,
      label: `${width}×${height} (1080p Full HD+)`,
      note: 'ผ่านเกณฑ์ความละเอียดระดับ 1080p คมชัดเหมาะสำหรับ TikTok Shop และ Shopee',
    };
  }
  if (shortSide >= 720) {
    return {
      passed: true,
      label: `${width}×${height} (720p HD)`,
      note: 'ผ่านเกณฑ์ความละเอียดขั้นต่ำ 720p ตามมาตรฐานแพลตฟอร์ม',
    };
  }
  return {
    passed: false,
    label: `${width}×${height} (ต่ำกว่า 720p)`,
    note: `ด้านสั้น ${shortSide}px (ด้านยาว ${longSide}px) ต่ำกว่าเกณฑ์ 720p แนะนำให้ Export ใหม่ที่ 720p หรือ 1080p`,
  };
}

export function computeOverallQcVerdict(
  resolutionPassed: boolean,
  dimensions: VideoQcDimension[]
): boolean {
  if (!resolutionPassed) return false;
  return dimensions.every((d) => d.passed);
}

export function validateAplCode(code: string): boolean {
  const trimmed = code.trim();
  return trimmed.length >= 4 && /^[A-Za-z0-9\-_]+$/.test(trimmed);
}

export interface AplPassState {
  code: string;
  savedAt: string;
  rememberForever: boolean;
}

export function loadAplPass(storage: Pick<Storage, 'getItem'> | null | undefined): AplPassState | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(APL_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AplPassState>;
    if (typeof parsed.code === 'string' && validateAplCode(parsed.code)) {
      return {
        code: parsed.code,
        savedAt: typeof parsed.savedAt === 'string' ? parsed.savedAt : new Date().toISOString(),
        rememberForever: parsed.rememberForever !== false,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function saveAplPass(
  storage: Pick<Storage, 'setItem'> | null | undefined,
  code: string,
  rememberForever = true
): AplPassState | null {
  if (!validateAplCode(code)) return null;
  const state: AplPassState = {
    code: code.trim().toUpperCase(),
    savedAt: new Date().toISOString(),
    rememberForever,
  };
  if (storage) {
    storage.setItem(APL_STORAGE_KEY, JSON.stringify(state));
  }
  return state;
}

export function clearAplPass(storage: Pick<Storage, 'removeItem'> | null | undefined): void {
  if (storage) {
    storage.removeItem(APL_STORAGE_KEY);
  }
}
