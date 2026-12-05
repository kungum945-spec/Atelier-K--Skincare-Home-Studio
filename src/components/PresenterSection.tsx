import React, { useEffect, useState } from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';
import {
  ASPECT_RATIO_OPTIONS,
  AspectRatioOption,
  PresenterConfig,
  ProductAnatomy,
  StoreProductInput,
  buildPresenterPrompt,
} from '../utils/studioRules';
import { copyToClipboard } from '../utils/mediaHelpers';

interface PresenterSectionProps {
  product: StoreProductInput;
  anatomy: ProductAnatomy | null;
}

const DEFAULT_CONFIG: PresenterConfig = {
  gender: 'female',
  age: 20,
  skinTone: 'fair_dewy_glow',
  outfitStyle: 'เสื้อเชิ้ตลินินสีขาวครีมสไตล์มินิมอล สะอาดตา',
  poseWithProduct: 'ถือสินค้าคู่ใบหน้าอย่างเป็นธรรมชาติ ยิ้มอ่อนโยน มองตรงเข้ากล้อง เห็นใบหน้าและผลิตภัณฑ์ชัดเจน',
  lightingMood: 'แสงธรรมชาติจากหน้าต่างตอนเช้า นุ่มนวล ผิวฉ่ำโกลว์เห็นรายละเอียดผิวจริง',
  aspectRatio: '9:16',
  customEdit: '',
};

const FEMALE_PORTRAIT = '/src/assets/images/presenter_female_portrait_1796373930481.jpg';
const MALE_PORTRAIT = '/src/assets/images/presenter_male_portrait_1796373930650.jpg';

export const PresenterSection: React.FC<PresenterSectionProps> = ({ product, anatomy }) => {
  const [config, setConfig] = useState<PresenterConfig>(DEFAULT_CONFIG);
  const [promptText, setPromptText] = useState<string>('');
  const [isManuallyEdited, setIsManuallyEdited] = useState(false);
  const [copied, setCopied] = useState(false);

  const productSummary = [
    product.productName,
    anatomy?.shapeAndStructure,
    anatomy?.colorsAndFinish,
    anatomy?.labelAndLogoDetails,
  ]
    .filter(Boolean)
    .join(' · ');

  useEffect(() => {
    if (!isManuallyEdited) {
      setPromptText(buildPresenterPrompt(config, productSummary));
    }
  }, [config, productSummary, isManuallyEdited]);

  const handleRegenerate = () => {
    setIsManuallyEdited(false);
    setPromptText(buildPresenterPrompt(config, productSummary));
  };

  const handleCopy = async () => {
    const ok = await copyToClipboard(promptText);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const activePortrait = config.gender === 'female' ? FEMALE_PORTRAIT : MALE_PORTRAIT;

  return (
    <section aria-labelledby="presenter-heading" className="grid gap-8 lg:grid-cols-12">
      {/* Controls */}
      <div className="space-y-6 rounded-xl border border-[#E7E3DC] bg-white p-6 lg:col-span-5">
        <div>
          <h2 id="presenter-heading" className="text-2xl font-semibold text-[#1C1917]">
            สร้าง Prompt พรีเซนเตอร์ AI
          </h2>
          <p className="mt-1 text-sm text-[#6B655E]">
            สำหรับสร้างรูปนายแบบ-นางแบบอายุ 20 ปี หน้าขาวใสฉ่ำโกลว์ เสมือนคนจริง เพื่อใช้เปลี่ยนแทนภาพนายแบบ/นางแบบของทางร้านก่อนนำไปสร้างคลิป
          </p>
        </div>

        {/* Visual Reference Card */}
        <div className="flex items-center gap-4 rounded-lg border border-[#E7E3DC] bg-[#FAF9F6] p-3">
          <div className="h-24 w-20 shrink-0 overflow-hidden rounded-md bg-[#E7E3DC]">
            <img
              src={activePortrait}
              alt={config.gender === 'female' ? 'ตัวอย่างพรีเซนเตอร์หญิง AI อายุ 20 ปี' : 'ตัวอย่างพรีเซนเตอร์ชาย AI อายุ 20 ปี'}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="min-w-0 text-sm">
            <p className="font-semibold text-[#1C1917]">
              {config.gender === 'female' ? 'นางแบบ AI หญิง' : 'นายแบบ AI ชาย'} · อายุ {config.age} ปี
            </p>
            <p className="mt-0.5 text-xs text-[#6B655E]">
              หน้าขาวใสฉ่ำโกลว์ · เห็นใบหน้าชัดเจน · ผิวพรรณดีสมจริง
            </p>
          </div>
        </div>

        {/* Gender */}
        <div>
          <span className="block text-sm font-medium text-[#1C1917]">เพศพรีเซนเตอร์</span>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setConfig((prev) => ({ ...prev, gender: 'female' }))}
              className={`whitespace-nowrap rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors ${
                config.gender === 'female'
                  ? 'border-[#1C1917] bg-[#1C1917] text-white'
                  : 'border-[#E7E3DC] bg-[#FAF9F6] text-[#1C1917] hover:bg-[#F0ECE3]'
              }`}
            >
              พรีเซนเตอร์หญิง
            </button>
            <button
              type="button"
              onClick={() => setConfig((prev) => ({ ...prev, gender: 'male' }))}
              className={`whitespace-nowrap rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors ${
                config.gender === 'male'
                  ? 'border-[#1C1917] bg-[#1C1917] text-white'
                  : 'border-[#E7E3DC] bg-[#FAF9F6] text-[#1C1917] hover:bg-[#F0ECE3]'
              }`}
            >
              พรีเซนเตอร์ชาย
            </button>
          </div>
        </div>

        {/* Age & Skin */}
        <div className="grid grid-cols-3 gap-4">
          <div className="col-span-1">
            <label htmlFor="presenter-age" className="block text-sm font-medium text-[#1C1917]">
              อายุ (ปี)
            </label>
            <input
              id="presenter-age"
              type="number"
              min={18}
              max={35}
              value={config.age}
              onChange={(e) => setConfig((prev) => ({ ...prev, age: Number(e.target.value) || 20 }))}
              className="mt-1.5 w-full rounded-lg border border-[#E7E3DC] bg-[#FAF9F6] px-3 py-2 font-mono text-sm tabular-nums text-[#1C1917] focus:border-[#9A432C] focus:outline-none"
            />
          </div>
          <div className="col-span-2">
            <label htmlFor="presenter-skin" className="block text-sm font-medium text-[#1C1917]">
              โทนผิวและความฉ่ำโกลว์
            </label>
            <select
              id="presenter-skin"
              value={config.skinTone}
              onChange={(e) =>
                setConfig((prev) => ({
                  ...prev,
                  skinTone: e.target.value as PresenterConfig['skinTone'],
                }))
              }
              className="mt-1.5 w-full rounded-lg border border-[#E7E3DC] bg-[#FAF9F6] px-3 py-2 text-sm text-[#1C1917] focus:border-[#9A432C] focus:outline-none"
            >
              <option value="fair_dewy_glow">หน้าขาวใสฉ่ำโกลว์ (แนะนำ)</option>
              <option value="bright_porcelain_glow">ขาวออร่าผิวละเอียดธรรมชาติ</option>
              <option value="natural_radiant_clear">ขาวกระจ่างใสสุขภาพดี</option>
            </select>
          </div>
        </div>

        {/* Aspect Ratio */}
        <div>
          <span className="block text-sm font-medium text-[#1C1917]">สัดส่วนภาพพรีเซนเตอร์</span>
          <div className="mt-2 grid grid-cols-4 gap-2">
            {ASPECT_RATIO_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setConfig((prev) => ({ ...prev, aspectRatio: opt.value as AspectRatioOption }))}
                className={`whitespace-nowrap rounded-lg border px-2 py-2 font-mono text-xs font-medium tabular-nums transition-colors ${
                  config.aspectRatio === opt.value
                    ? 'border-[#1C1917] bg-[#1C1917] text-white'
                    : 'border-[#E7E3DC] bg-[#FAF9F6] text-[#1C1917] hover:bg-[#F0ECE3]'
                }`}
              >
                {opt.value}
              </button>
            ))}
          </div>
        </div>

        {/* Pose & Outfit */}
        <div>
          <label htmlFor="presenter-pose" className="block text-sm font-medium text-[#1C1917]">
            ท่าทางคู่สินค้า
          </label>
          <input
            id="presenter-pose"
            type="text"
            value={config.poseWithProduct}
            onChange={(e) => setConfig((prev) => ({ ...prev, poseWithProduct: e.target.value }))}
            className="mt-1.5 w-full rounded-lg border border-[#E7E3DC] bg-[#FAF9F6] px-3 py-2 text-sm text-[#1C1917] focus:border-[#9A432C] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="presenter-outfit" className="block text-sm font-medium text-[#1C1917]">
            การแต่งกาย
          </label>
          <input
            id="presenter-outfit"
            type="text"
            value={config.outfitStyle}
            onChange={(e) => setConfig((prev) => ({ ...prev, outfitStyle: e.target.value }))}
            className="mt-1.5 w-full rounded-lg border border-[#E7E3DC] bg-[#FAF9F6] px-3 py-2 text-sm text-[#1C1917] focus:border-[#9A432C] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="presenter-custom" className="block text-sm font-medium text-[#1C1917]">
            แก้ไข / เพิ่มเติมรายละเอียดฉากหรือทรงผมได้เอง
          </label>
          <textarea
            id="presenter-custom"
            rows={2}
            value={config.customEdit}
            onChange={(e) => setConfig((prev) => ({ ...prev, customEdit: e.target.value }))}
            placeholder="เช่น ฉากหลังห้องน้ำมินิมอลโทนครีม, รวบผมต่ำ, ถือขวดด้วยมือขวา"
            className="mt-1.5 w-full rounded-lg border border-[#E7E3DC] bg-[#FAF9F6] px-3 py-2 text-sm text-[#1C1917] focus:border-[#9A432C] focus:outline-none"
          />
        </div>
      </div>

      {/* Prompt Output & Direct Editing */}
      <div className="flex flex-col rounded-xl border border-[#E7E3DC] bg-white p-6 lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7E3DC] pb-4">
          <div>
            <h3 className="text-lg font-semibold text-[#1C1917]">
              Prompt พรีเซนเตอร์ AI (แก้ไขเพิ่มเติมและคัดลอกได้)
            </h3>
            <p className="mt-0.5 text-xs text-[#6B655E]">
              {productSummary
                ? `เชื่อมข้อมูลสินค้าอัตโนมัติ: ${product.productName || 'อ้างอิงตามภาพสินค้า'}`
                : 'พร้อมข้อกำหนดคงรูปทรง ฉลาก โลโก้ สี ขนาด ตัวอักษรของสินค้าตามจริง'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRegenerate}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E7E3DC] bg-[#FAF9F6] px-3 py-2 text-xs font-medium text-[#1C1917] transition-colors hover:bg-[#F0ECE3]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              รีเซ็ตตามค่าที่เลือก
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#9A432C] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#823622]"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'คัดลอกแล้ว' : 'คัดลอก Prompt พรีเซนเตอร์'}
            </button>
          </div>
        </div>

        <label htmlFor="presenter-prompt-editor" className="sr-only">
          แก้ไขข้อความ Prompt พรีเซนเตอร์ AI
        </label>
        <textarea
          id="presenter-prompt-editor"
          value={promptText}
          onChange={(e) => {
            setIsManuallyEdited(true);
            setPromptText(e.target.value);
          }}
          rows={15}
          className="mt-4 w-full flex-1 rounded-lg border border-[#E7E3DC] bg-[#FAF9F6] p-4 text-sm leading-relaxed text-[#1C1917] focus:border-[#9A432C] focus:outline-none"
        />

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B655E]">
          <span>
            นำไปใช้ร่วมกับภาพสินค้าจริงเพื่อสร้างภาพพรีเซนเตอร์ใหม่แทนนายแบบ/นางแบบเดิมของร้าน
          </span>
          <span className="font-mono tabular-nums">{promptText.length} ตัวอักษร</span>
        </div>
      </div>
    </section>
  );
};
