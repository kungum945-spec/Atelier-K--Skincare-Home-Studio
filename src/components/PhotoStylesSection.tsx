import React, { useEffect, useState } from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';
import {
  POST_PHOTO_STYLES,
  ProductAnatomy,
  StoreProductInput,
  buildPostPhotoPrompt,
} from '../utils/studioRules';
import { copyToClipboard } from '../utils/mediaHelpers';

interface PhotoStylesSectionProps {
  product: StoreProductInput;
  anatomy: ProductAnatomy | null;
}

export const PhotoStylesSection: React.FC<PhotoStylesSectionProps> = ({ product, anatomy }) => {
  const [selectedId, setSelectedId] = useState<number>(1);
  const [includeProductContext, setIncludeProductContext] = useState<boolean>(true);
  const [customNotes, setCustomNotes] = useState<string>('');
  const [promptEditor, setPromptEditor] = useState<string>('');
  const [isEdited, setIsEdited] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const selectedStyle = POST_PHOTO_STYLES.find((s) => s.id === selectedId) || POST_PHOTO_STYLES[0];

  useEffect(() => {
    if (!isEdited) {
      if (includeProductContext) {
        setPromptEditor(buildPostPhotoPrompt(selectedStyle, product, anatomy, customNotes));
      } else {
        const extra = customNotes.trim() ? `\n\n${customNotes.trim()}` : '';
        setPromptEditor(`${selectedStyle.basePrompt}${extra}`);
      }
    }
  }, [selectedStyle, product, anatomy, includeProductContext, customNotes, isEdited]);

  const handleSelectStyle = (id: number) => {
    setSelectedId(id);
    setIsEdited(false);
  };

  const handleResetPrompt = () => {
    setIsEdited(false);
    setPromptEditor(
      includeProductContext
        ? buildPostPhotoPrompt(selectedStyle, product, anatomy, customNotes)
        : selectedStyle.basePrompt
    );
  };

  const handleCopy = async () => {
    const ok = await copyToClipboard(promptEditor);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <section aria-labelledby="photostyles-heading" className="grid gap-8 lg:grid-cols-12">
      {/* Style Selector List (11 Styles) */}
      <div className="rounded-xl border border-[#E7E3DC] bg-white p-5 lg:col-span-5">
        <div className="border-b border-[#E7E3DC] pb-4">
          <h2 id="photostyles-heading" className="text-2xl font-semibold text-[#1C1917]">
            ชุดภาพโพสต์ขาย 11 สไตล์
          </h2>
          <p className="mt-1 text-sm text-[#6B655E]">
            เลือกสไตล์ที่ต้องการ พร้อมผสานข้อมูลสินค้าจริงอัตโนมัติ แก้ไขและคัดลอกไปสร้างภาพได้ทันที
          </p>
        </div>

        <div className="mt-4 max-h-[600px] space-y-2 overflow-y-auto pr-1">
          {POST_PHOTO_STYLES.map((style) => {
            const active = style.id === selectedId;
            return (
              <button
                key={style.id}
                type="button"
                onClick={() => handleSelectStyle(style.id)}
                className={`w-full rounded-lg border p-3.5 text-left transition-colors ${
                  active
                    ? 'border-[#9A432C] bg-[#FAF4F1]'
                    : 'border-[#E7E3DC] bg-[#FAF9F6] hover:bg-[#F3EFE8]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[#1C1917]">{style.title}</span>
                  <span className="shrink-0 font-mono text-xs text-[#6B655E] tabular-nums">
                    {style.aspectRatio}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#6B655E]">{style.subtitle}</p>
                <p className="mt-1.5 text-[11px] text-[#857D74]">{style.bestFor}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Style Prompt Editor */}
      <div className="flex flex-col rounded-xl border border-[#E7E3DC] bg-white p-6 lg:col-span-7">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E7E3DC] pb-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#6B655E]">
              <span>สไตล์ที่ {selectedStyle.id} จาก 11</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">อัตราส่วน {selectedStyle.aspectRatio}</span>
            </div>
            <h3 className="mt-1 text-xl font-semibold text-[#1C1917]">{selectedStyle.title}</h3>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleResetPrompt}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E7E3DC] bg-[#FAF9F6] px-3 py-2 text-xs font-medium text-[#1C1917] transition-colors hover:bg-[#F0ECE3]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              รีเซ็ตต้นฉบับ
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#9A432C] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#823622]"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'คัดลอก Prompt แล้ว' : 'คัดลอก Prompt'}
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <label className="flex cursor-pointer items-center gap-2 text-sm text-[#1C1917]">
            <input
              type="checkbox"
              checked={includeProductContext}
              onChange={(e) => {
                setIncludeProductContext(e.target.checked);
                setIsEdited(false);
              }}
              className="h-4 w-4 accent-[#9A432C]"
            />
            <span>แทรกข้อมูลสินค้าจริงจากร้าน + ข้อกำหนดห้ามเปลี่ยนฉลาก/โลโก้อัตโนมัติ</span>
          </label>
        </div>

        <div className="mt-4">
          <label htmlFor="photo-custom-notes" className="block text-xs font-medium text-[#6B655E]">
            ปรับแต่งเพิ่มเติม (เช่น พร็อพประกอบ หรือข้อความภาษาไทยเน้นจุดเด่นสินค้าบนภาพทั้ง 11 สไตล์)
          </label>
          <input
            id="photo-custom-notes"
            type="text"
            value={customNotes}
            onChange={(e) => {
              setCustomNotes(e.target.value);
              setIsEdited(false);
            }}
            placeholder="เช่น ข้อความบนภาพ: ซึมไวไม่เหนียว / วางข้างดอกคาโมมายล์สีขาว"
            className="mt-1.5 w-full rounded-lg border border-[#E7E3DC] bg-[#FAF9F6] px-3 py-2 text-sm text-[#1C1917] focus:border-[#9A432C] focus:outline-none"
          />
        </div>

        <label htmlFor="photo-prompt-editor" className="sr-only">
          แก้ไข Prompt ภาพโพสต์ขาย
        </label>
        <textarea
          id="photo-prompt-editor"
          value={promptEditor}
          onChange={(e) => {
            setIsEdited(true);
            setPromptEditor(e.target.value);
          }}
          rows={15}
          className="mt-4 w-full flex-1 rounded-lg border border-[#E7E3DC] bg-[#FAF9F6] p-4 text-sm leading-relaxed text-[#1C1917] focus:border-[#9A432C] focus:outline-none"
        />
      </div>
    </section>
  );
};
