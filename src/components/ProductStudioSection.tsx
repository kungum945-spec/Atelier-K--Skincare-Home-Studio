import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  ImagePlus,
  Loader2,
  Sparkles,
  Trash2,
  Volume2,
} from 'lucide-react';
import {
  ASPECT_RATIO_OPTIONS,
  AspectRatioOption,
  CLIP_FORMAT_OPTIONS,
  ClipFormatId,
  DEMO_STYLE_OPTIONS,
  DURATION_OPTIONS,
  DemoStyleId,
  DurationOption,
  GeneratedClipPackage,
  MAX_PRODUCT_IMAGES,
  ProductCategory,
  RESOLUTION_OPTIONS,
  ResolutionOption,
  StoreProductInput,
} from '../utils/studioRules';
import {
  UploadedImageItem,
  copyToClipboard,
  fileToUploadedImage,
  urlToUploadedImage,
} from '../utils/mediaHelpers';

interface ProductStudioSectionProps {
  images: UploadedImageItem[];
  setImages: React.Dispatch<React.SetStateAction<UploadedImageItem[]>>;
  product: StoreProductInput;
  setProduct: React.Dispatch<React.SetStateAction<StoreProductInput>>;
  result: GeneratedClipPackage | null;
  setResult: React.Dispatch<React.SetStateAction<GeneratedClipPackage | null>>;
  hasAplPass: boolean;
  onRequestAplSetup: () => void;
}

const DEMO_HERO_IMG = '/src/assets/images/hero_skincare_atelier_1796373932224.jpg';
const DEMO_SERUM_IMG = '/src/assets/images/demo_serum_bottle_1796373930039.jpg';
const DEMO_DIFFUSER_IMG = '/src/assets/images/demo_home_diffuser_1796373929987.jpg';

export const ProductStudioSection: React.FC<ProductStudioSectionProps> = ({
  images,
  setImages,
  product,
  setProduct,
  result,
  setResult,
  hasAplPass,
  onRequestAplSetup,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [aspectRatio, setAspectRatio] = useState<AspectRatioOption>('9:16');
  const [resolution, setResolution] = useState<ResolutionOption>('1080p');
  const [duration, setDuration] = useState<DurationOption>(20);
  const [clipFormat, setClipFormat] = useState<ClipFormatId>('ugc_minimal');
  const [demoStyle, setDemoStyle] = useState<DemoStyleId>('skincare_dropper');

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedKey, setCopiedKey] = useState<string>('');

  const handleCopy = async (key: string, value: string) => {
    const ok = await copyToClipboard(value);
    if (ok) {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 1800);
    }
  };

  const handleImageUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setErrorMsg('');
    const remaining = MAX_PRODUCT_IMAGES - images.length;
    if (remaining <= 0) {
      setErrorMsg(`อัปโหลดรูปสินค้าได้สูงสุด ${MAX_PRODUCT_IMAGES} รูป`);
      return;
    }
    try {
      const selected = Array.from(files).slice(0, remaining);
      const converted = await Promise.all(selected.map((f) => fileToUploadedImage(f)));
      setImages((prev) => [...prev, ...converted].slice(0, MAX_PRODUCT_IMAGES));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'ไม่สามารถอัปโหลดรูปภาพได้');
    }
  };

  const handleLoadDemo = async (type: 'skincare' | 'home') => {
    setErrorMsg('');
    try {
      if (type === 'skincare') {
        const img = await urlToUploadedImage(DEMO_SERUM_IMG, 'demo_vitamin_c_serum.jpg');
        setImages([img]);
        setProduct({
          productName: 'Vitamin C Brightening Serum 30ml',
          category: 'skincare',
          storeHighlights:
            'เซรั่มเนื้อบางเบา สูตร Stable 15% Vita-C Complex + Hyaluronic Acid ช่วยดูแลผิวให้แลดูชุ่มชื้นและกระจ่างใสอย่างเป็นธรรมชาติ ขนาด 30ml ขวดแก้วสีชาพร้อมหัวดรอปเปอร์',
          storePriceOrPromo: '',
          targetAudience: 'ผู้ที่มีปัญหาผิวแห้งขาดน้ำหรือผิวดูหมองคล้ำ',
        });
        setDemoStyle('skincare_dropper');
      } else {
        const img = await urlToUploadedImage(DEMO_DIFFUSER_IMG, 'demo_sage_reed_diffuser.jpg');
        setImages([img]);
        setProduct({
          productName: 'ก้านไม้หอมเซรามิก Minimal Sage Reed Diffuser',
          category: 'home',
          storeHighlights:
            'ขวดเซรามิกเนื้อด้านสีเขียวเซจพร้อมก้านไม้หวายธรรมชาติ ช่วยกระจายกลิ่นหอมอ่อนโยนในห้องนั่งเล่นหรือห้องนอน ดีไซน์มินิมอลวางตกแต่งบ้านได้',
          storePriceOrPromo: '',
          targetAudience: 'คนแต่งบ้านสไตล์มินิมอลและผู้ที่ชอบกลิ่นหอมผ่อนคลาย',
        });
        setDemoStyle('home_cozy_corner');
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'ไม่สามารถโหลดสินค้าตัวอย่างได้');
    }
  };

  const handleCategoryChange = (category: ProductCategory) => {
    setProduct((prev) => ({ ...prev, category }));
    const firstStyleForCat = DEMO_STYLE_OPTIONS.find((d) => d.category === category);
    if (firstStyleForCat) {
      setDemoStyle(firstStyleForCat.id);
    }
  };

  const handleGenerate = async () => {
    setErrorMsg('');
    if (!hasAplPass) {
      onRequestAplSetup();
      return;
    }
    if (!product.productName.trim() && images.length === 0) {
      setErrorMsg('กรุณาอัปโหลดรูปสินค้าอย่างน้อย 1 รูป หรือระบุชื่อสินค้าและจุดเด่นจากร้าน');
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/studio/analyze-generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          images: images.map((img) => ({ data: img.data, mimeType: img.mimeType })),
          product,
          settings: {
            aspectRatio,
            resolution,
            duration,
            clipFormat,
            demoStyle,
          },
        }),
      });
      const json = await response.json();
      if (!response.ok) {
        throw new Error(json.error || 'สร้างสคริปต์และ Prompt ไม่สำเร็จ');
      }
      setResult(json as GeneratedClipPackage);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการประมวลผล');
    } finally {
      setIsLoading(false);
    }
  };

  const filteredDemoStyles = DEMO_STYLE_OPTIONS.filter((d) => d.category === product.category);

  return (
    <section aria-labelledby="studio-heading" className="grid gap-8 lg:grid-cols-12">
      {/* Left Panel: Upload + Store Info + Video Settings */}
      <div className="space-y-6 rounded-xl border border-[#E7E3DC] bg-white p-6 lg:col-span-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="studio-heading" className="text-2xl font-semibold text-[#1C1917]">
              วิเคราะห์สินค้า & สร้าง Prompt คลิป
            </h2>
            <p className="mt-1 text-sm text-[#6B655E]">
              อัปโหลดรูปสินค้าสูงสุด 6 รูป เพื่อให้ AI วิเคราะห์รูปทรง ฉลาก โลโก้ และสร้างบทพูดพร้อม Prompt ทีละฉากตามจริง
            </p>
          </div>
        </div>

        {/* Demo Quick Loaders */}
        <div className="flex flex-wrap items-center gap-2 border-y border-[#E7E3DC] py-3">
          <span className="text-xs font-medium text-[#6B655E]">ทดลองด่วน:</span>
          <button
            type="button"
            onClick={() => handleLoadDemo('skincare')}
            className="whitespace-nowrap rounded-lg border border-[#E7E3DC] bg-[#FAF9F6] px-3 py-1.5 text-xs font-medium text-[#1C1917] transition-colors hover:bg-[#F0ECE3]"
          >
            ตัวอย่างสกินแคร์ (เซรั่ม)
          </button>
          <button
            type="button"
            onClick={() => handleLoadDemo('home')}
            className="whitespace-nowrap rounded-lg border border-[#E7E3DC] bg-[#FAF9F6] px-3 py-1.5 text-xs font-medium text-[#1C1917] transition-colors hover:bg-[#F0ECE3]"
          >
            ตัวอย่างของใช้ในบ้าน (ก้านไม้หอม)
          </button>
        </div>

        {/* Multi-Image Upload (Max 6) */}
        <div>
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#1C1917]">
              รูปสินค้าอ้างอิง (หลายมุมช่วยให้วิเคราะห์รูปทรงแม่นยำ)
            </span>
            <span className="font-mono text-xs tabular-nums text-[#6B655E]">
              {images.length} / {MAX_PRODUCT_IMAGES} รูป
            </span>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => {
              handleImageUpload(e.target.files);
              e.target.value = '';
            }}
          />

          <div className="mt-2.5 grid grid-cols-3 gap-2.5">
            {images.map((img, idx) => (
              <div
                key={img.id}
                className="group relative aspect-square overflow-hidden rounded-lg border border-[#E7E3DC] bg-[#FAF9F6]"
              >
                <img
                  src={img.previewUrl}
                  alt={`รูปสินค้า ${idx + 1}`}
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setImages((prev) => prev.filter((item) => item.id !== img.id))}
                  aria-label={`ลบรูปสินค้าที่ ${idx + 1}`}
                  className="absolute right-1.5 top-1.5 rounded-md bg-black/65 p-1 text-white opacity-90 transition-opacity hover:bg-black"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}

            {images.length < MAX_PRODUCT_IMAGES && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex aspect-square flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-[#D5CFC4] bg-[#FAF9F6] p-2 text-center text-xs text-[#6B655E] transition-colors hover:border-[#9A432C] hover:text-[#1C1917]"
              >
                <ImagePlus className="h-5 w-5" />
                <span>เพิ่มรูป ({MAX_PRODUCT_IMAGES - images.length})</span>
              </button>
            )}
          </div>
        </div>

        {/* Store Product Information */}
        <div className="space-y-3.5">
          <div>
            <label htmlFor="product-name" className="block text-sm font-medium text-[#1C1917]">
              ชื่อสินค้า (ตามจริงจากร้านค้า)
            </label>
            <input
              id="product-name"
              type="text"
              value={product.productName}
              onChange={(e) => setProduct((prev) => ({ ...prev, productName: e.target.value }))}
              placeholder="เช่น เซรั่มวิตามินซี 30ml หรือ กล่องจัดระเบียบอเนกประสงค์"
              className="mt-1.5 w-full rounded-lg border border-[#E7E3DC] bg-[#FAF9F6] px-3 py-2 text-sm text-[#1C1917] focus:border-[#9A432C] focus:outline-none"
            />
          </div>

          <div>
            <span className="block text-sm font-medium text-[#1C1917]">หมวดหมู่สินค้า</span>
            <div className="mt-1.5 grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'skincare', label: 'สกินแคร์' },
                  { id: 'beauty', label: 'บิวตี้/เมคอัพ' },
                  { id: 'home', label: 'ของใช้ในบ้าน' },
                ] as const
              ).map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategoryChange(cat.id)}
                  className={`whitespace-nowrap rounded-lg border px-2 py-2 text-xs font-medium transition-colors ${
                    product.category === cat.id
                      ? 'border-[#1C1917] bg-[#1C1917] text-white'
                      : 'border-[#E7E3DC] bg-[#FAF9F6] text-[#1C1917] hover:bg-[#F0ECE3]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="store-highlights" className="block text-sm font-medium text-[#1C1917]">
              จุดเด่นและคุณสมบัติจริงที่ร้านระบุ (AI จะอ้างอิงเฉพาะข้อมูลนี้เท่านั้น)
            </label>
            <textarea
              id="store-highlights"
              rows={3}
              value={product.storeHighlights}
              onChange={(e) => setProduct((prev) => ({ ...prev, storeHighlights: e.target.value }))}
              placeholder="ระบุส่วนผสม วัสดุ ปริมาณ หรือจุดเด่นจริงจากหน้าร้าน (ห้ามอวดอ้างเกินจริง)"
              className="mt-1.5 w-full rounded-lg border border-[#E7E3DC] bg-[#FAF9F6] px-3 py-2 text-sm text-[#1C1917] focus:border-[#9A432C] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3">
            <div>
              <label htmlFor="store-price" className="block text-xs font-medium text-[#1C1917]">
                ราคา/โปรโมชันร้าน (ถ้ามี)
              </label>
              <input
                id="store-price"
                type="text"
                value={product.storePriceOrPromo}
                onChange={(e) =>
                  setProduct((prev) => ({ ...prev, storePriceOrPromo: e.target.value }))
                }
                placeholder="เว้นว่าง = ไม่แจ้งราคา"
                className="mt-1 w-full rounded-lg border border-[#E7E3DC] bg-[#FAF9F6] px-3 py-2 text-sm text-[#1C1917] focus:border-[#9A432C] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="target-audience" className="block text-xs font-medium text-[#1C1917]">
                กลุ่มผู้ใช้งาน
              </label>
              <input
                id="target-audience"
                type="text"
                value={product.targetAudience}
                onChange={(e) =>
                  setProduct((prev) => ({ ...prev, targetAudience: e.target.value }))
                }
                placeholder="เช่น คนผิวแห้ง / คนแต่งบ้าน"
                className="mt-1 w-full rounded-lg border border-[#E7E3DC] bg-[#FAF9F6] px-3 py-2 text-sm text-[#1C1917] focus:border-[#9A432C] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Technical Video Settings */}
        <div className="space-y-4 border-t border-[#E7E3DC] pt-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className="block text-xs font-medium text-[#1C1917]">สัดส่วนภาพ/คลิป</span>
              <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                {ASPECT_RATIO_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setAspectRatio(opt.value)}
                    className={`whitespace-nowrap rounded-lg border px-2 py-1.5 font-mono text-xs font-medium tabular-nums transition-colors ${
                      aspectRatio === opt.value
                        ? 'border-[#1C1917] bg-[#1C1917] text-white'
                        : 'border-[#E7E3DC] bg-[#FAF9F6] text-[#1C1917] hover:bg-[#F0ECE3]'
                    }`}
                  >
                    {opt.value}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium text-[#1C1917]">ความละเอียด</span>
              <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                {RESOLUTION_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setResolution(opt.value)}
                    className={`whitespace-nowrap rounded-lg border px-2 py-1.5 font-mono text-xs font-medium tabular-nums transition-colors ${
                      resolution === opt.value
                        ? 'border-[#1C1917] bg-[#1C1917] text-white'
                        : 'border-[#E7E3DC] bg-[#FAF9F6] text-[#1C1917] hover:bg-[#F0ECE3]'
                    }`}
                  >
                    {opt.value}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Duration = 10s (1 scene) or 20s (2 scenes) */}
          <div>
            <span className="block text-xs font-medium text-[#1C1917]">ความยาวคลิป & จำนวนฉาก</span>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              {DURATION_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setDuration(opt.value)}
                  className={`whitespace-nowrap rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                    duration === opt.value
                      ? 'border-[#1C1917] bg-[#1C1917] text-white'
                      : 'border-[#E7E3DC] bg-[#FAF9F6] text-[#1C1917] hover:bg-[#F0ECE3]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Clip Format */}
          <div>
            <span className="block text-xs font-medium text-[#1C1917]">รูปแบบคลิป</span>
            <div className="mt-1.5 grid grid-cols-2 gap-1.5">
              {CLIP_FORMAT_OPTIONS.map((fmt) => (
                <button
                  key={fmt.id}
                  type="button"
                  onClick={() => setClipFormat(fmt.id)}
                  className={`truncate rounded-lg border px-2.5 py-2 text-left text-xs font-medium transition-colors ${
                    clipFormat === fmt.id
                      ? 'border-[#1C1917] bg-[#1C1917] text-white'
                      : 'border-[#E7E3DC] bg-[#FAF9F6] text-[#1C1917] hover:bg-[#F0ECE3]'
                  }`}
                >
                  {fmt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Demo Style */}
          <div>
            <label htmlFor="demo-style-select" className="block text-xs font-medium text-[#1C1917]">
              สไตล์การสาธิตสินค้า
            </label>
            <select
              id="demo-style-select"
              value={demoStyle}
              onChange={(e) => setDemoStyle(e.target.value as DemoStyleId)}
              className="mt-1.5 w-full rounded-lg border border-[#E7E3DC] bg-[#FAF9F6] px-3 py-2 text-xs text-[#1C1917] focus:border-[#9A432C] focus:outline-none"
            >
              {filteredDemoStyles.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="button"
          disabled={isLoading}
          onClick={handleGenerate}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#9A432C] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#823622] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              กำลังวิเคราะห์รูปทรงสินค้าและสร้าง Prompt...
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              วิเคราะห์สินค้าและสร้างสคริปต์ + Prompt
            </>
          )}
        </button>

        {errorMsg && (
          <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
      </div>

      {/* Right Panel: Generated Package */}
      <div className="space-y-6 lg:col-span-7">
        {isLoading ? (
          <div className="space-y-4 rounded-xl border border-[#E7E3DC] bg-white p-6">
            <div className="h-6 w-48 animate-pulse rounded bg-[#EFECE5]" />
            <div className="h-24 w-full animate-pulse rounded bg-[#F5F2EB]" />
            <div className="h-36 w-full animate-pulse rounded bg-[#F5F2EB]" />
            <div className="h-36 w-full animate-pulse rounded bg-[#F5F2EB]" />
          </div>
        ) : !result ? (
          <div className="overflow-hidden rounded-xl border border-[#E7E3DC] bg-white">
            <div className="aspect-[16/9] w-full overflow-hidden bg-[#EFECE5]">
              <img
                src={DEMO_HERO_IMG}
                alt="ตัวอย่างการจัดแสงสินค้าสกินแคร์สไตล์มินิมอล"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="p-6">
              <h3 className="text-xl font-semibold text-[#1C1917]">
                พร้อมวิเคราะห์สินค้าและสร้างคอนเทนต์ TikTok Shop & Shopee
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#6B655E]">
                อัปโหลดภาพสินค้าหลายมุม (สูงสุด 6 รูป) หรือกดโหลดสินค้าตัวอย่างทางด้านซ้าย จากนั้นกดสร้างเพื่อรับผลลัพธ์ครบชุด:
              </p>
              <ul className="mt-4 grid gap-2.5 text-sm text-[#44403C] sm:grid-cols-2">
                <li>· วิเคราะห์รูปทรง สี ฉลาก โลโก้ และตัวอักษรตามจริง</li>
                <li>· Hook 3 วิ + บทพูดฉากละไม่เกิน 10 วิ (เปิดลบ-ปิดบวก)</li>
                <li>· โหมดบทพากย์ ASMR แยกสำหรับลงเสียงใน CapCut</li>
                <li>· Prompt รายฉาก + แคปชั่นและแฮชแท็กแบบไม่อวดอ้าง</li>
              </ul>
            </div>
          </div>
        ) : (
          <>
            {/* 1. Product Anatomy Verification */}
            <div className="rounded-xl border border-[#E7E3DC] bg-white p-6">
              <h3 className="text-lg font-semibold text-[#1C1917]">
                1. ผลวิเคราะห์รูปทรงและคุณสมบัติสินค้าตามจริง
              </h3>
              <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs text-[#6B655E]">รูปทรงและโครงสร้าง</dt>
                  <dd className="mt-0.5 text-[#1C1917]">{result.anatomy.shapeAndStructure}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#6B655E]">สีและพื้นผิว</dt>
                  <dd className="mt-0.5 text-[#1C1917]">{result.anatomy.colorsAndFinish}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#6B655E]">ขนาดและสัดส่วน</dt>
                  <dd className="mt-0.5 text-[#1C1917]">{result.anatomy.estimatedSizeAndProportion}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#6B655E]">ฉลากและโลโก้</dt>
                  <dd className="mt-0.5 text-[#1C1917]">{result.anatomy.labelAndLogoDetails}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#6B655E]">ตัวอักษรที่เห็นบนสินค้า</dt>
                  <dd className="mt-0.5 text-[#1C1917]">{result.anatomy.visibleTextOnPackaging}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#6B655E]">เนื้อสัมผัส / วัสดุ</dt>
                  <dd className="mt-0.5 text-[#1C1917]">{result.anatomy.textureOrMaterial}</dd>
                </div>
              </dl>
            </div>

            {/* 2. 3-Sec Hook */}
            <div className="rounded-xl border border-[#E7E3DC] bg-white p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold text-[#1C1917]">2. Hook ดึงดูดความสนใจ 3 วินาทีแรก</h3>
                  <p className="text-xs text-[#6B655E]">
                    ประมาณเวลาพูด <span className="font-mono tabular-nums">{result.estimatedHookSec}s</span> · กระชับจากจุดเด่นจริง
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy('hook', result.hook3Sec)}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E7E3DC] bg-[#FAF9F6] px-3 py-1.5 text-xs font-medium text-[#1C1917] transition-colors hover:bg-[#F0ECE3]"
                >
                  {copiedKey === 'hook' ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedKey === 'hook' ? 'คัดลอกแล้ว' : 'คัดลอก Hook'}
                </button>
              </div>
              <textarea
                rows={2}
                value={result.hook3Sec}
                onChange={(e) =>
                  setResult((prev) => (prev ? { ...prev, hook3Sec: e.target.value } : prev))
                }
                aria-label="ข้อความ Hook 3 วินาที"
                className="mt-3 w-full rounded-lg border border-[#E7E3DC] bg-[#FAF9F6] p-3 text-sm font-medium text-[#1C1917] focus:border-[#9A432C] focus:outline-none"
              />
            </div>

            {/* 3. Scene-by-Scene Script & Prompts */}
            {result.scenes.map((scene, idx) => (
              <div key={scene.sceneNumber} className="space-y-4 rounded-xl border border-[#E7E3DC] bg-white p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7E3DC] pb-3">
                  <div>
                    <h3 className="text-lg font-semibold text-[#1C1917]">
                      ฉากที่ {scene.sceneNumber} (ความยาว {scene.durationSec} วินาที)
                    </h3>
                    <p className="text-xs text-[#6B655E]">
                      เวลาพูดโดยประมาณ <span className="font-mono tabular-nums">{scene.estimatedSpeechSec}s / 10s</span> · เปิดด้วยลบและปิดจบด้วยบวก
                    </p>
                  </div>
                </div>

                {/* Spoken Script */}
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor={`scene-script-${scene.sceneNumber}`}
                      className="text-sm font-medium text-[#1C1917]"
                    >
                      บทพูดฉากที่ {scene.sceneNumber} (บังคับไม่เกิน 10 วินาที)
                    </label>
                    <button
                      type="button"
                      onClick={() => handleCopy(`script-${scene.sceneNumber}`, scene.spokenScript)}
                      className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E7E3DC] bg-[#FAF9F6] px-3 py-1.5 text-xs font-medium text-[#1C1917] transition-colors hover:bg-[#F0ECE3]"
                    >
                      {copiedKey === `script-${scene.sceneNumber}` ? (
                        <Check className="h-3.5 w-3.5 text-emerald-700" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      {copiedKey === `script-${scene.sceneNumber}` ? 'คัดลอกแล้ว' : 'คัดลอกบทพูด'}
                    </button>
                  </div>
                  <textarea
                    id={`scene-script-${scene.sceneNumber}`}
                    rows={3}
                    value={scene.spokenScript}
                    onChange={(e) => {
                      const val = e.target.value;
                      setResult((prev) => {
                        if (!prev) return prev;
                        const nextScenes = [...prev.scenes];
                        nextScenes[idx] = { ...nextScenes[idx], spokenScript: val };
                        return { ...prev, scenes: nextScenes };
                      });
                    }}
                    className="mt-1.5 w-full rounded-lg border border-[#E7E3DC] bg-[#FAF9F6] p-3 text-sm leading-relaxed text-[#1C1917] focus:border-[#9A432C] focus:outline-none"
                  />
                  <p className="mt-1 text-xs text-[#6B655E]">
                    จังหวะการพูด: {scene.voiceoverDeliveryNote} · เสียง ASMR: {scene.asmrAudioCue}
                  </p>
                </div>

                {/* Video Prompt */}
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor={`scene-prompt-${scene.sceneNumber}`}
                      className="text-sm font-medium text-[#1C1917]"
                    >
                      Prompt สร้างวิดีโอฉากที่ {scene.sceneNumber} ({aspectRatio} · {resolution})
                    </label>
                    <button
                      type="button"
                      onClick={() => handleCopy(`prompt-${scene.sceneNumber}`, scene.videoPrompt)}
                      className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#9A432C] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#823622]"
                    >
                      {copiedKey === `prompt-${scene.sceneNumber}` ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      {copiedKey === `prompt-${scene.sceneNumber}` ? 'คัดลอกแล้ว' : `คัดลอก Prompt ฉาก ${scene.sceneNumber}`}
                    </button>
                  </div>
                  <textarea
                    id={`scene-prompt-${scene.sceneNumber}`}
                    rows={5}
                    value={scene.videoPrompt}
                    onChange={(e) => {
                      const val = e.target.value;
                      setResult((prev) => {
                        if (!prev) return prev;
                        const nextScenes = [...prev.scenes];
                        nextScenes[idx] = { ...nextScenes[idx], videoPrompt: val };
                        return { ...prev, scenes: nextScenes };
                      });
                    }}
                    className="mt-1.5 w-full rounded-lg border border-[#E7E3DC] bg-[#FAF9F6] p-3 text-xs leading-relaxed text-[#1C1917] focus:border-[#9A432C] focus:outline-none"
                  />
                </div>
              </div>
            ))}

            {/* 4. Dedicated ASMR & Voiceover Copy Block */}
            <div className="rounded-xl border border-[#E7E3DC] bg-white p-6">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Volume2 className="h-4 w-4 text-[#9A432C]" />
                  <h3 className="text-lg font-semibold text-[#1C1917]">
                    สคริปต์โหมด ASMR + เสียงพากย์ (พร้อมใช้ใน CapCut / แอปพากย์)
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy('asmr', result.asmrScriptFull)}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E7E3DC] bg-[#FAF9F6] px-3 py-1.5 text-xs font-medium text-[#1C1917] transition-colors hover:bg-[#F0ECE3]"
                >
                  {copiedKey === 'asmr' ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedKey === 'asmr' ? 'คัดลอกแล้ว' : 'คัดลอก ASMR'}
                </button>
              </div>
              <textarea
                rows={4}
                value={result.asmrScriptFull}
                onChange={(e) =>
                  setResult((prev) => (prev ? { ...prev, asmrScriptFull: e.target.value } : prev))
                }
                aria-label="สคริปต์ ASMR และเสียงพากย์"
                className="mt-3 w-full rounded-lg border border-[#E7E3DC] bg-[#FAF9F6] p-3 text-sm leading-relaxed text-[#1C1917] focus:border-[#9A432C] focus:outline-none"
              />
            </div>

            {/* 5. Caption & Hashtags */}
            <div className="rounded-xl border border-[#E7E3DC] bg-white p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold text-[#1C1917]">
                    แคปชั่นและแฮชแท็ก TikTok Shop & Shopee
                  </h3>
                  <p className="text-xs text-[#6B655E]">
                    กระชับ ได้ใจความ ไม่อวดอ้างเกินจริง ไม่แต่งราคาหรือส่วนลดเอง
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    handleCopy('caption', `${result.caption}\n\n${result.hashtags.join(' ')}`)
                  }
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E7E3DC] bg-[#FAF9F6] px-3 py-1.5 text-xs font-medium text-[#1C1917] transition-colors hover:bg-[#F0ECE3]"
                >
                  {copiedKey === 'caption' ? (
                    <Check className="h-3.5 w-3.5 text-emerald-700" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copiedKey === 'caption' ? 'คัดลอกแล้ว' : 'คัดลอกแคปชั่น + แฮชแท็ก'}
                </button>
              </div>
              <p className="mt-3 rounded-lg border border-[#E7E3DC] bg-[#FAF9F6] p-3.5 text-sm leading-relaxed text-[#1C1917]">
                {result.caption}
              </p>
              <p className="mt-2.5 text-xs font-medium text-[#9A432C]">
                {result.hashtags.join(' ')}
              </p>
            </div>
          </>
        )}
      </div>
    </section>
  );
};
