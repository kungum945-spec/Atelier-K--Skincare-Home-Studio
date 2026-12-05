import React, { useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Film, ShieldCheck, Upload, XCircle } from 'lucide-react';
import { StoreProductInput, VideoQcReport } from '../utils/studioRules';
import {
  ExtractedVideoData,
  UploadedImageItem,
  createSampleQcPackage,
  extractVideoFramesAndMeta,
} from '../utils/mediaHelpers';

interface VideoQcSectionProps {
  referenceImages: UploadedImageItem[];
  product: StoreProductInput;
}

export const VideoQcSection: React.FC<VideoQcSectionProps> = ({ referenceImages, product }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [videoUrl, setVideoUrl] = useState<string>('');
  const [samplePreviewUrl, setSamplePreviewUrl] = useState<string>('');
  const [videoName, setVideoName] = useState<string>('');
  const [extracted, setExtracted] = useState<ExtractedVideoData | null>(null);
  const [report, setReport] = useState<VideoQcReport | null>(null);
  const [isInspecting, setIsInspecting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleVideoSelected = async (file: File) => {
    setErrorMsg('');
    setReport(null);
    setSamplePreviewUrl('');
    if (videoUrl) {
      URL.revokeObjectURL(videoUrl);
    }
    const nextUrl = URL.createObjectURL(file);
    setVideoUrl(nextUrl);
    setVideoName(file.name);

    try {
      const data = await extractVideoFramesAndMeta(nextUrl, 4);
      setExtracted(data);
    } catch (err) {
      setExtracted(null);
      setErrorMsg(err instanceof Error ? err.message : 'ไม่สามารถอ่านข้อมูลวิดีโอได้');
    }
  };

  const handleRunSampleQc = (width: number, height: number) => {
    setErrorMsg('');
    setReport(null);
    if (videoUrl) {
      URL.revokeObjectURL(videoUrl);
      setVideoUrl('');
    }
    try {
      const sample = createSampleQcPackage(
        width,
        height,
        product.productName || 'VITAMIN C SERUM'
      );
      setVideoName(sample.fileName);
      setSamplePreviewUrl(sample.previewUrl);
      setExtracted(sample.extracted);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'ไม่สามารถสร้างคลิปทดสอบได้');
    }
  };

  const handleInspectVideo = async () => {
    if (!extracted) {
      setErrorMsg('กรุณานำเข้าคลิปวิดีโอที่สร้างเสร็จแล้วก่อนกดตรวจสอบ');
      return;
    }
    setErrorMsg('');
    setIsInspecting(true);
    try {
      const res = await fetch('/api/studio/verify-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          referenceImages: referenceImages.map((img) => ({
            data: img.data,
            mimeType: img.mimeType,
          })),
          videoFrames: extracted.frames,
          videoMeta: {
            width: extracted.width,
            height: extracted.height,
            durationSec: extracted.durationSec,
          },
          product,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'การตรวจสอบคลิปไม่สำเร็จ');
      }
      setReport(json as VideoQcReport);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการตรวจคลิป');
    } finally {
      setIsInspecting(false);
    }
  };

  return (
    <section aria-labelledby="qc-heading" className="grid gap-8 lg:grid-cols-12">
      {/* Left: Video Import & Preview */}
      <div className="space-y-5 rounded-xl border border-[#E7E3DC] bg-white p-6 lg:col-span-5">
        <div>
          <h2 id="qc-heading" className="text-2xl font-semibold text-[#1C1917]">
            ตรวจคลิปวิดีโอก่อนโพสต์จริง
          </h2>
          <p className="mt-1 text-sm text-[#6B655E]">
            นำเข้าคลิปที่สร้างเสร็จแล้วเพื่อตรวจความละเอียด (720p / 1080p ถือว่าผ่านเกณฑ์) พร้อมให้ AI เทียบรูปทรง สี ขนาด ฉลาก โลโก้ และตัวอักษรกับรูปสินค้าต้นฉบับ
          </p>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="video/mp4,video/webm,video/quicktime,video/*"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleVideoSelected(f);
            e.target.value = '';
          }}
        />

        <div className="rounded-xl border border-dashed border-[#D5CFC4] bg-[#FAF9F6] p-5 text-center">
          <Film className="mx-auto h-7 w-7 text-[#6B655E]" />
          <p className="mt-2 text-sm font-medium text-[#1C1917]">
            นำเข้าไฟล์วิดีโอที่สร้างเสร็จแล้ว (.mp4 / .webm / .mov)
          </p>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#1C1917] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#332E2A]"
            >
              <Upload className="h-3.5 w-3.5" />
              เลือกไฟล์วิดีโอ
            </button>
            <button
              type="button"
              onClick={() => handleRunSampleQc(720, 1280)}
              className="whitespace-nowrap rounded-lg border border-[#E7E3DC] bg-white px-3 py-2 text-xs font-medium text-[#1C1917] transition-colors hover:bg-[#F0ECE3]"
            >
              ลองคลิปตัวอย่าง 720p
            </button>
            <button
              type="button"
              onClick={() => handleRunSampleQc(480, 854)}
              className="whitespace-nowrap rounded-lg border border-[#E7E3DC] bg-white px-3 py-2 text-xs font-medium text-[#6B655E] transition-colors hover:bg-[#F0ECE3]"
            >
              ลองคลิปต่ำกว่า 720p
            </button>
          </div>
        </div>

        {(videoUrl || samplePreviewUrl) && (
          <div className="space-y-3 rounded-lg border border-[#E7E3DC] bg-[#FAF9F6] p-4">
            <div className="flex items-center justify-between gap-2 text-xs text-[#6B655E]">
              <span className="truncate font-medium text-[#1C1917]">{videoName}</span>
              {extracted && (
                <span className="shrink-0 font-mono tabular-nums">
                  {extracted.width}×{extracted.height} · {extracted.durationSec.toFixed(1)}s
                </span>
              )}
            </div>
            {videoUrl ? (
              <video
                src={videoUrl}
                controls
                className="max-h-64 w-full rounded-lg bg-black object-contain"
              />
            ) : (
              <img
                src={samplePreviewUrl}
                alt="ตัวอย่างเฟรมวิดีโอสำหรับทดสอบระบบตรวจ"
                className="max-h-64 w-full rounded-lg border border-[#E7E3DC] bg-white object-contain"
              />
            )}
            {extracted && extracted.frames.length > 0 && (
              <div>
                <p className="mb-1.5 text-xs text-[#6B655E]">
                  เฟรมภาพที่ดึงมาวิเคราะห์ ({extracted.frames.length} เฟรม)
                </p>
                <div className="grid grid-cols-4 gap-2">
                  {extracted.frames.map((frame, i) => (
                    <img
                      key={i}
                      src={`data:${frame.mimeType};base64,${frame.data}`}
                      alt={`เฟรมที่ ${i + 1}`}
                      className="h-16 w-full rounded border border-[#E7E3DC] object-cover"
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        <div className="text-xs text-[#6B655E]">
          รูปสินค้าอ้างอิงที่เชื่อมอยู่:{' '}
          <span className="font-mono font-medium tabular-nums text-[#1C1917]">
            {referenceImages.length} รูป
          </span>
          {referenceImages.length === 0 && ' (แนะนำให้อัปโหลดรูปสินค้าในแท็บหลักเพื่อเทียบความแม่นยำสูงสุด)'}
        </div>

        <button
          type="button"
          disabled={!extracted || isInspecting}
          onClick={handleInspectVideo}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#9A432C] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#823622] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ShieldCheck className="h-4 w-4" />
          {isInspecting ? 'กำลังตรวจความตรงปกและ 720p/1080p...' : 'เริ่มตรวจคลิปความตรงปก'}
        </button>

        {errorMsg && (
          <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
      </div>

      {/* Right: QC Verdict Report */}
      <div className="rounded-xl border border-[#E7E3DC] bg-white p-6 lg:col-span-7">
        {!report ? (
          <div className="flex h-full min-h-[380px] flex-col items-center justify-center text-center">
            <ShieldCheck className="h-10 w-10 text-[#B8AFA3]" />
            <h3 className="mt-3 text-lg font-semibold text-[#1C1917]">
              รอผลการตรวจสอบความตรงปก
            </h3>
            <p className="mt-1 max-w-md text-sm text-[#6B655E]">
              เมื่อนำเข้าคลิปวิดีโอและกดตรวจสอบ ระบบจะตรวจทั้งเกณฑ์ความละเอียด 720p / 1080p และเปรียบเทียบรูปทรง สี ขนาด ฉลาก โลโก้ ตัวอักษร เพื่อแจ้งว่าผ่านหรือไม่ผ่านก่อนนำไปใช้งานจริง
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Overall Verdict */}
            <div
              className={`flex flex-wrap items-center justify-between gap-4 rounded-xl border p-4 ${
                report.overallPassed
                  ? 'border-emerald-300 bg-emerald-50/70'
                  : 'border-red-300 bg-red-50/70'
              }`}
            >
              <div className="flex items-center gap-3">
                {report.overallPassed ? (
                  <CheckCircle2 className="h-7 w-7 shrink-0 text-emerald-700" />
                ) : (
                  <XCircle className="h-7 w-7 shrink-0 text-red-700" />
                )}
                <div>
                  <h3 className="text-lg font-bold text-[#1C1917]">
                    {report.overallPassed ? 'สรุปผล: ผ่านเกณฑ์พร้อมใช้งาน' : 'สรุปผล: ไม่ผ่านเกณฑ์ (ควรแก้ไขก่อนโพสต์)'}
                  </h3>
                  <p className="text-xs text-[#44403C]">
                    ความละเอียดที่ตรวจพบ: <span className="font-mono font-semibold">{report.detectedResolutionLabel}</span> · ความยาว{' '}
                    <span className="font-mono tabular-nums">{report.durationSec}s</span>
                  </p>
                </div>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-[#1C1917]">{report.summary}</p>

            {/* 7 Dimensions Table */}
            <div className="divide-y divide-[#E7E3DC] rounded-lg border border-[#E7E3DC]">
              {report.dimensions.map((dim) => (
                <div key={dim.key} className="flex items-start justify-between gap-4 p-3.5">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#1C1917]">{dim.label}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#6B655E]">{dim.note}</p>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-xs font-semibold ${
                      dim.passed ? 'text-emerald-700' : 'text-red-700'
                    }`}
                  >
                    {dim.passed ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" />
                        ผ่าน
                      </>
                    ) : (
                      <>
                        <XCircle className="h-4 w-4" />
                        ไม่ผ่าน
                      </>
                    )}
                  </span>
                </div>
              ))}
            </div>

            {/* Actionable Fix Recommendations */}
            {report.fixRecommendations.length > 0 && (
              <div className="rounded-lg border border-[#E7E3DC] bg-[#FAF9F6] p-4">
                <h4 className="text-sm font-semibold text-[#1C1917]">คำแนะนำการแก้ไขก่อนนำไปใช้งานจริง</h4>
                <ul className="mt-2 list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-[#44403C]">
                  {report.fixRecommendations.map((rec, idx) => (
                    <li key={idx}>{rec}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
