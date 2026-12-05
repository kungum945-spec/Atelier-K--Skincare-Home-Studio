import React, { useEffect, useState } from 'react';
import { KeyRound } from 'lucide-react';
import {
  AplPassState,
  DEFAULT_FREE_APL_CODE,
  GeneratedClipPackage,
  StoreProductInput,
  clearAplPass,
  loadAplPass,
  saveAplPass,
  validateAplCode,
} from './utils/studioRules';
import { UploadedImageItem } from './utils/mediaHelpers';
import { AplCodeModal } from './components/AplCodeModal';
import { ProductStudioSection } from './components/ProductStudioSection';
import { PresenterSection } from './components/PresenterSection';
import { PhotoStylesSection } from './components/PhotoStylesSection';
import { VideoQcSection } from './components/VideoQcSection';

type ActiveTab = 'studio' | 'presenter' | 'photos' | 'qc';

const NAV_TABS: { id: ActiveTab; label: string }[] = [
  { id: 'studio', label: 'สร้างคลิปและสคริปต์' },
  { id: 'presenter', label: 'พรีเซนเตอร์ AI' },
  { id: 'photos', label: 'ภาพโพสต์ขาย 11 สไตล์' },
  { id: 'qc', label: 'ตรวจคลิปตรงปก' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('studio');
  const [images, setImages] = useState<UploadedImageItem[]>([]);
  const [product, setProduct] = useState<StoreProductInput>({
    productName: '',
    category: 'skincare',
    storeHighlights: '',
    storePriceOrPromo: '',
    targetAudience: '',
  });
  const [generatedPackage, setGeneratedPackage] = useState<GeneratedClipPackage | null>(null);

  // One-time APL Free Access Code state persisted in localStorage
  const [aplPass, setAplPass] = useState<AplPassState | null>(null);
  const [inlineAplInput, setInlineAplInput] = useState(DEFAULT_FREE_APL_CODE);
  const [inlineAplError, setInlineAplError] = useState('');
  const [isAplModalOpen, setIsAplModalOpen] = useState(false);

  useEffect(() => {
    const stored = loadAplPass(window.localStorage);
    if (stored) {
      setAplPass(stored);
      setInlineAplInput(stored.code);
    }
  }, []);

  const handleSaveApl = (code: string, rememberForever: boolean) => {
    const saved = saveAplPass(rememberForever ? window.localStorage : null, code, rememberForever);
    if (saved) {
      setAplPass(saved);
      setInlineAplInput(saved.code);
      setInlineAplError('');
    }
  };

  const handleClearApl = () => {
    clearAplPass(window.localStorage);
    setAplPass(null);
    setInlineAplInput(DEFAULT_FREE_APL_CODE);
  };

  const handleInlineAplSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateAplCode(inlineAplInput)) {
      setInlineAplError('กรุณากรอกรหัส APL อย่างน้อย 4 ตัวอักษร');
      return;
    }
    handleSaveApl(inlineAplInput, true);
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#1C1917]">
      {/* Top Bar Contract: 3 Zones (Wordmark — 4 Single-line Nav Links — 1 Primary Action) */}
      <header className="sticky top-0 z-30 border-b border-[#E7E3DC] bg-[#FAF9F6]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-8 px-6 py-3.5">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('studio')}
            className="font-editorial whitespace-nowrap shrink-0 text-xl font-semibold tracking-tight text-[#1C1917]"
          >
            Atelier K
          </button>

          {/* Zone 2: 4 concise single-line navigation links */}
          <nav aria-label="เมนูหลักสตูดิโอ" className="hidden items-center gap-6 md:flex">
            {NAV_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`whitespace-nowrap shrink-0 border-b-2 py-1 text-sm font-medium transition-colors ${
                    isActive
                      ? 'border-[#9A432C] text-[#1C1917]'
                      : 'border-transparent text-[#6B655E] hover:text-[#1C1917]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setIsAplModalOpen(true)}
              className={`inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg px-4 py-2 text-xs font-medium transition-colors ${
                aplPass
                  ? 'border border-[#E7E3DC] bg-white text-[#1C1917] hover:bg-[#F3EFE8]'
                  : 'bg-[#9A432C] text-white hover:bg-[#823622]'
              }`}
            >
              <KeyRound className="h-3.5 w-3.5" />
              {aplPass ? `รหัส APL: ${aplPass.code}` : 'ตั้งค่ารหัส APL ฟรี'}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Strip */}
        <div className="flex items-center gap-4 overflow-x-auto border-t border-[#E7E3DC] px-4 py-2 md:hidden">
          {NAV_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`whitespace-nowrap shrink-0 border-b-2 pb-1 text-xs font-medium ${
                  isActive
                    ? 'border-[#9A432C] text-[#1C1917]'
                    : 'border-transparent text-[#6B655E]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      <main className="mx-auto max-w-[1280px] px-6 py-8">
        {/* Compact Editorial Intro & One-Time APL Free Access Bar */}
        <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[#E7E3DC] pb-6 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-medium text-[#9A432C]">
              TikTok Shop & Shopee Creator Workspace · สกินแคร์ ความงาม และของใช้ในบ้าน
            </p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight text-[#1C1917] sm:text-4xl">
              สตูดิโอสร้างคอนเทนต์และตรวจคลิปตรงปก
            </h1>
          </div>

          {!aplPass ? (
            <form
              onSubmit={handleInlineAplSave}
              className="flex flex-wrap items-center gap-2 rounded-lg border border-[#E7E3DC] bg-white p-2.5"
            >
              <label htmlFor="inline-apl-input" className="text-xs font-medium text-[#1C1917]">
                รหัส APL ฟรี (บันทึกครั้งเดียว):
              </label>
              <input
                id="inline-apl-input"
                type="text"
                value={inlineAplInput}
                onChange={(e) => {
                  setInlineAplInput(e.target.value);
                  setInlineAplError('');
                }}
                placeholder="APL-FREE-STUDIO"
                className="w-40 rounded-md border border-[#E7E3DC] bg-[#FAF9F6] px-2.5 py-1.5 font-mono text-xs text-[#1C1917] focus:border-[#9A432C] focus:outline-none"
              />
              <button
                type="submit"
                className="whitespace-nowrap rounded-md bg-[#1C1917] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#332E2A]"
              >
                บันทึกใช้งานตลอด
              </button>
              {inlineAplError && <span className="text-xs text-red-700">{inlineAplError}</span>}
            </form>
          ) : (
            <div className="text-xs text-[#6B655E]">
              <span>รหัส APL ฟรีบันทึกแล้ว ({aplPass.code})</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>พร้อมสร้างคลิปต่อเนื่องโดยไม่ต้องยืนยันซ้ำ</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => setIsAplModalOpen(true)}
                className="font-medium text-[#9A432C] underline-offset-2 hover:underline"
              >
                แก้ไขรหัส
              </button>
            </div>
          )}
        </div>

        {/* Active Workspace View */}
        {activeTab === 'studio' && (
          <ProductStudioSection
            images={images}
            setImages={setImages}
            product={product}
            setProduct={setProduct}
            result={generatedPackage}
            setResult={setGeneratedPackage}
            hasAplPass={Boolean(aplPass)}
            onRequestAplSetup={() => setIsAplModalOpen(true)}
          />
        )}

        {activeTab === 'presenter' && (
          <PresenterSection
            product={product}
            anatomy={generatedPackage?.anatomy ?? null}
          />
        )}

        {activeTab === 'photos' && (
          <PhotoStylesSection
            product={product}
            anatomy={generatedPackage?.anatomy ?? null}
          />
        )}

        {activeTab === 'qc' && (
          <VideoQcSection
            referenceImages={images}
            product={product}
          />
        )}
      </main>

      <footer className="border-t border-[#E7E3DC] bg-[#FAF9F6] py-6">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-6 text-xs text-[#6B655E]">
          <span>Atelier K Studio · TikTok Shop & Shopee Creator Workflow</span>
          <span>เกณฑ์มาตรฐาน: คลิป 720p / 1080p · อ้างอิงข้อมูลจริงจากร้านค้าเท่านั้น</span>
        </div>
      </footer>

      <AplCodeModal
        isOpen={isAplModalOpen}
        aplPass={aplPass}
        onClose={() => setIsAplModalOpen(false)}
        onSave={handleSaveApl}
        onClear={handleClearApl}
      />
    </div>
  );
}
