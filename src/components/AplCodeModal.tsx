import React, { useEffect, useState } from 'react';
import { Check, KeyRound, Trash2, X } from 'lucide-react';
import { AplPassState, DEFAULT_FREE_APL_CODE, validateAplCode } from '../utils/studioRules';

interface AplCodeModalProps {
  isOpen: boolean;
  aplPass: AplPassState | null;
  onClose: () => void;
  onSave: (code: string, rememberForever: boolean) => void;
  onClear: () => void;
}

export const AplCodeModal: React.FC<AplCodeModalProps> = ({
  isOpen,
  aplPass,
  onClose,
  onSave,
  onClear,
}) => {
  const [codeInput, setCodeInput] = useState(aplPass?.code || DEFAULT_FREE_APL_CODE);
  const [rememberForever, setRememberForever] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (isOpen) {
      setCodeInput(aplPass?.code || DEFAULT_FREE_APL_CODE);
      setRememberForever(aplPass?.rememberForever ?? true);
      setErrorMsg('');
    }
  }, [isOpen, aplPass]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateAplCode(codeInput)) {
      setErrorMsg('กรุณากรอกรหัส APL อย่างน้อย 4 ตัวอักษร (ใช้ตัวอักษรภาษาอังกฤษ ตัวเลข หรือขีดกลาง)');
      return;
    }
    onSave(codeInput, rememberForever);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="apl-modal-title"
    >
      <div className="w-full max-w-md rounded-xl border border-[#E7E3DC] bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="apl-modal-title" className="text-xl font-semibold text-[#1C1917]">
              รหัส APL ฟรี (บันทึกครั้งเดียว)
            </h2>
            <p className="mt-1 text-sm text-[#6B655E]">
              บันทึกรหัสครั้งเดียวเพื่อใช้งานสร้างสคริปต์และ Prompt ต่อเนื่องได้ตลอดโดยไม่ต้องกดยืนยันซ้ำทุกครั้ง
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างรหัส APL"
            className="rounded-lg p-2 text-[#6B655E] transition-colors hover:bg-[#F3F0EA] hover:text-[#1C1917]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="apl-code-input" className="block text-sm font-medium text-[#1C1917]">
              รหัส APL สำหรับใช้งานสตูดิโอ
            </label>
            <div className="mt-1.5 flex gap-2">
              <div className="relative flex-1">
                <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B655E]" />
                <input
                  id="apl-code-input"
                  type="text"
                  value={codeInput}
                  onChange={(e) => {
                    setCodeInput(e.target.value);
                    setErrorMsg('');
                  }}
                  placeholder="เช่น APL-FREE-STUDIO"
                  className="w-full rounded-lg border border-[#E7E3DC] bg-[#FAF9F6] py-2.5 pl-9 pr-3 font-mono text-sm text-[#1C1917] focus:border-[#9A432C] focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  setCodeInput(DEFAULT_FREE_APL_CODE);
                  setErrorMsg('');
                }}
                className="shrink-0 whitespace-nowrap rounded-lg border border-[#E7E3DC] bg-[#FAF9F6] px-3 py-2 text-xs font-medium text-[#1C1917] transition-colors hover:bg-[#F0ECE3]"
              >
                ใช้รหัสฟรีเริ่มต้น
              </button>
            </div>
            {errorMsg && <p className="mt-1.5 text-xs text-red-700">{errorMsg}</p>}
          </div>

          <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-[#E7E3DC] bg-[#FAF9F6] p-3">
            <input
              type="checkbox"
              checked={rememberForever}
              onChange={(e) => setRememberForever(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[#9A432C]"
            />
            <span className="text-sm text-[#1C1917]">
              บันทึกรหัสนี้ไว้ในเบราว์เซอร์ตลอดไป ไม่ต้องถามยืนยันก่อนสร้างคลิปทุกครั้ง
            </span>
          </label>

          <div className="flex items-center justify-between gap-3 pt-2">
            {aplPass ? (
              <button
                type="button"
                onClick={() => {
                  onClear();
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E7E3DC] px-3 py-2 text-xs font-medium text-[#6B655E] transition-colors hover:border-red-300 hover:text-red-700"
              >
                <Trash2 className="h-3.5 w-3.5" />
                ล้างรหัสที่บันทึก
              </button>
            ) : (
              <span className="text-xs text-[#6B655E]">ระบบ AI พร้อมใช้งานอัตโนมัติ</span>
            )}

            <button
              type="submit"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#9A432C] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#823622]"
            >
              <Check className="h-4 w-4" />
              บันทึกรหัส APL
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
