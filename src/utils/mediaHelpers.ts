export interface UploadedImageItem {
  id: string;
  name: string;
  data: string; // base64 without data: prefix
  mimeType: string;
  previewUrl: string;
}

export async function fileToUploadedImage(file: File): Promise<UploadedImageItem> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
      if (!match) {
        reject(new Error('ไม่สามารถอ่านไฟล์รูปภาพได้'));
        return;
      }
      resolve({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        name: file.name,
        mimeType: match[1],
        data: match[2],
        previewUrl: dataUrl,
      });
    };
    reader.onerror = () => reject(new Error('เกิดข้อผิดพลาดในการอ่านไฟล์รูปภาพ'));
    reader.readAsDataURL(file);
  });
}

export async function urlToUploadedImage(url: string, name: string): Promise<UploadedImageItem> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`โหลดรูปตัวอย่างไม่สำเร็จ (${response.status})`);
  }
  const blob = await response.blob();
  const file = new File([blob], name, { type: blob.type || 'image/jpeg' });
  return fileToUploadedImage(file);
}

export interface ExtractedVideoData {
  width: number;
  height: number;
  durationSec: number;
  frames: { data: string; mimeType: string; timestampSec: number }[];
}

export async function extractVideoFramesAndMeta(
  fileUrl: string,
  maxFrames = 4
): Promise<ExtractedVideoData> {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.muted = true;
    video.playsInline = true;
    video.src = fileUrl;

    let settled = false;
    const cleanup = () => {
      video.pause();
      video.removeAttribute('src');
      video.load();
    };

    const fail = (msg: string) => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new Error(msg));
    };

    const safetyTimer = setTimeout(() => {
      fail('ใช้เวลาประมวลผลวิดีโอนานเกินไป กรุณาลองไฟล์ MP4 หรือ WebM ขนาดสั้นกว่านี้');
    }, 10000);

    video.onerror = () => {
      clearTimeout(safetyTimer);
      fail('ไม่สามารถอ่านไฟล์วิดีโอนี้ได้ กรุณาใช้ไฟล์ MP4 หรือ WebM');
    };

    const processFrames = async () => {
      if (settled) return;
      try {
        const width = video.videoWidth || 0;
        const height = video.videoHeight || 0;
        const rawDuration = video.duration;
        const hasFiniteDuration = Number.isFinite(rawDuration) && rawDuration > 0;
        const durationSec = hasFiniteDuration ? rawDuration : 1.5;

        const canvas = document.createElement('canvas');
        const targetW = Math.min(width || 720, 720);
        const targetH = width > 0 ? Math.round((targetW / width) * height) : 1280;
        canvas.width = Math.max(targetW, 160);
        canvas.height = Math.max(targetH, 160);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          throw new Error('ไม่สามารถสร้าง Canvas สำหรับดึงเฟรมวิดีโอ');
        }

        const frames: { data: string; mimeType: string; timestampSec: number }[] = [];
        if (hasFiniteDuration) {
          const stepCount = Math.min(maxFrames, Math.max(2, Math.floor(durationSec)));
          for (let i = 0; i < stepCount; i++) {
            const ts = Math.min(durationSec * 0.9, (durationSec / (stepCount + 1)) * (i + 1));
            await new Promise<void>((seekResolve) => {
              const onSeeked = () => {
                video.removeEventListener('seeked', onSeeked);
                seekResolve();
              };
              video.addEventListener('seeked', onSeeked);
              video.currentTime = ts;
              setTimeout(() => {
                video.removeEventListener('seeked', onSeeked);
                seekResolve();
              }, 450);
            });
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
            frames.push({
              data: dataUrl.replace(/^data:[^;]+;base64,/, ''),
              mimeType: 'image/jpeg',
              timestampSec: Number(ts.toFixed(1)),
            });
          }
        } else {
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const firstUrl = canvas.toDataURL('image/jpeg', 0.82);
          frames.push({
            data: firstUrl.replace(/^data:[^;]+;base64,/, ''),
            mimeType: 'image/jpeg',
            timestampSec: 0.2,
          });
        }

        clearTimeout(safetyTimer);
        settled = true;
        cleanup();
        resolve({ width, height, durationSec, frames });
      } catch (err) {
        clearTimeout(safetyTimer);
        fail(err instanceof Error ? err.message : 'ไม่สามารถดึงเฟรมวิดีโอได้');
      }
    };

    video.onloadeddata = () => {
      processFrames();
    };
  });
}

/**
 * Generates deterministic sample frames & metadata at the exact requested resolution for QC testing.
 */
export function createSampleQcPackage(
  width: number,
  height: number,
  productLabel: string
): { extracted: ExtractedVideoData; previewUrl: string; fileName: string } {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');

  const frames: { data: string; mimeType: string; timestampSec: number }[] = [];
  const timestamps = [1.0, 3.0, 6.0, 8.5];

  for (let i = 0; i < timestamps.length; i++) {
    ctx.fillStyle = '#FAF9F6';
    ctx.fillRect(0, 0, width, height);

    // Subtle table line
    ctx.fillStyle = '#E7E3DC';
    ctx.fillRect(0, height * 0.72, width, height * 0.28);

    // Amber bottle silhouette matching demo skincare product
    const bw = Math.round(width * 0.28);
    const bh = Math.round(height * 0.34);
    const bx = Math.round((width - bw) / 2);
    const by = Math.round(height * 0.36);

    ctx.fillStyle = '#7C3F1D';
    ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = '#1C1917';
    ctx.fillRect(bx + bw * 0.24, by - bh * 0.16, bw * 0.52, bh * 0.16);
    ctx.fillStyle = '#F5F2EB';
    ctx.fillRect(bx + 10, by + bh * 0.22, bw - 20, bh * 0.52);

    ctx.fillStyle = '#1C1917';
    ctx.font = `600 ${Math.max(14, Math.round(width * 0.036))}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText((productLabel || 'VITAMIN C SERUM').slice(0, 18), width / 2, by + bh * 0.46);
    ctx.font = `400 ${Math.max(11, Math.round(width * 0.024))}px sans-serif`;
    ctx.fillText('30ml · Scene ' + (i + 1), width / 2, by + bh * 0.62);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.86);
    frames.push({
      data: dataUrl.replace(/^data:[^;]+;base64,/, ''),
      mimeType: 'image/jpeg',
      timestampSec: timestamps[i],
    });
  }

  return {
    extracted: {
      width,
      height,
      durationSec: 10.0,
      frames,
    },
    previewUrl: `data:image/jpeg;base64,${frames[0].data}`,
    fileName: `sample_qc_${width}x${height}.mp4`,
  };
}

export async function copyToClipboard(text: string): Promise<boolean> {
  if (!text) return false;
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
