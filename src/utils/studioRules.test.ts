import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ASPECT_RATIO_OPTIONS,
  DEFAULT_FREE_APL_CODE,
  MAX_PRODUCT_IMAGES,
  POST_PHOTO_STYLES,
  buildPostPhotoPrompt,
  buildPresenterPrompt,
  clampTextToMaxSeconds,
  clearAplPass,
  computeOverallQcVerdict,
  detectOverclaims,
  ensureMandatoryFidelityClause,
  estimateSpeechSeconds,
  evaluateVideoResolution,
  getSceneCountForDuration,
  loadAplPass,
  sanitizeOverclaims,
  saveAplPass,
  validateAplCode,
} from './studioRules';

test('supports all 4 aspect ratios and max 6 product images', () => {
  const ratios = ASPECT_RATIO_OPTIONS.map((r) => r.value);
  assert.deepEqual(ratios, ['9:16', '1:1', '16:9', '4:5']);
  assert.equal(MAX_PRODUCT_IMAGES, 6);
});

test('duration maps strictly to 10s = 1 scene and 20s = 2 scenes', () => {
  assert.equal(getSceneCountForDuration(10), 1);
  assert.equal(getSceneCountForDuration(20), 2);
});

test('speech estimation and clamping respect 3s hook and 10s scene cap', () => {
  const longText =
    'เซรั่มวิตามินซีขวดนี้เนื้อบางเบาซึมไวช่วยให้ผิวแลดูชุ่มชื้นกระจ่างใสอย่างเป็นธรรมชาติเหมาะสำหรับใช้เป็นประจำทุกเช้าและก่อนนอนโดยไม่เหนียวเหนอะหนะเลยค่ะทดสอบความยาวเกินสิบวินาทีแน่นอน';
  assert.ok(estimateSpeechSeconds(longText) > 10);
  const clamped10 = clampTextToMaxSeconds(longText, 10);
  assert.ok(estimateSpeechSeconds(clamped10) <= 10);

  const clamped3 = clampTextToMaxSeconds(longText, 3);
  assert.ok(estimateSpeechSeconds(clamped3) <= 3);
});

test('overclaim detector catches "ตรงปก 100%" and exaggerated claims', () => {
  const badCopy = 'การันตีผลลัพธ์ ขาวถาวร สินค้าตรงปก 100% หายขาดแน่นอน';
  const warnings = detectOverclaims(badCopy);
  assert.ok(warnings.length >= 3);
  const cleaned = sanitizeOverclaims(badCopy);
  assert.equal(cleaned.includes('ตรงปก 100%'), false);
  assert.equal(cleaned.includes('ขาวถาวร'), false);
});

test('mandatory fidelity clause is always appended if missing', () => {
  const raw = 'Close-up studio shot of serum bottle on wooden table.';
  const guarded = ensureMandatoryFidelityClause(raw);
  assert.ok(guarded.includes('คงรูปทรง'));
  assert.ok(guarded.includes('ฉลาก'));
  assert.ok(guarded.includes('โลโก้'));
  assert.ok(guarded.includes('ห้ามแต่งเติม'));
});

test('all 11 post photo styles are present with correct aspect ratios and Thai highlight text rule', () => {
  assert.equal(POST_PHOTO_STYLES.length, 11);
  for (let i = 0; i < 10; i++) {
    assert.equal(POST_PHOTO_STYLES[i].aspectRatio, '4:5');
  }
  assert.equal(POST_PHOTO_STYLES[10].aspectRatio, '1:1');

  for (const style of POST_PHOTO_STYLES) {
    assert.ok(
      style.basePrompt.includes(
        'ข้อความบนภาพ: ใส่ข้อความภาษาไทย เน้นจุดเด่นของสินค้า ลายมือเป็นธรรมชาติ ข้อความต่อช่อง อ่านง่าย สะกดถูกต้อง สีข้อความเข้ากับสินค้า ไม่บดบังตัวสินค้า และไม่ใส่ข้อความมากเกินไป'
      ),
      `Style ${style.id} missing unified text-on-image rule`
    );
    assert.equal(style.basePrompt.includes('ไม่มีข้อความเพิ่มเติม'), false);
    assert.equal(style.basePrompt.includes('ไม่มีตัวอักษรที่สร้างขึ้นเอง'), false);
  }

  const prompt11 = buildPostPhotoPrompt(
    POST_PHOTO_STYLES[10],
    {
      productName: 'Amber Serum 30ml',
      category: 'skincare',
      storeHighlights: 'เนื้อเซรั่มบางเบา ซึมไว',
      storePriceOrPromo: '',
      targetAudience: 'คนผิวหมองคล้ำ',
    },
    null,
    ''
  );
  assert.ok(prompt11.includes('ห้ามใส่ราคา'));
  assert.ok(prompt11.includes('คงรูปทรง'));
});

test('presenter prompt includes age 20 glowing clear skin and photorealistic cues', () => {
  const prompt = buildPresenterPrompt({
    gender: 'female',
    age: 20,
    skinTone: 'fair_dewy_glow',
    outfitStyle: 'เสื้อลินินสีขาวมินิมอล',
    poseWithProduct: 'ถือขวดเซรั่มข้างแก้ม ยิ้มเล็กน้อย',
    lightingMood: 'แสงธรรมชาติริมหน้าต่าง',
    aspectRatio: '9:16',
    customEdit: 'ฉากหลังห้องนอนโทนครีม',
  });
  assert.ok(prompt.includes('อายุ 20 ปี'));
  assert.ok(prompt.includes('ฉ่ำโกลว์'));
  assert.ok(prompt.includes('เสมือนคนจริง'));
  assert.ok(prompt.includes('คงรูปทรง'));
});

test('video resolution evaluator passes 720p and 1080p and fails below 720p', () => {
  assert.equal(evaluateVideoResolution(720, 1280).passed, true);
  assert.equal(evaluateVideoResolution(1280, 720).passed, true);
  assert.equal(evaluateVideoResolution(1080, 1920).passed, true);
  assert.equal(evaluateVideoResolution(720, 720).passed, true);
  assert.equal(evaluateVideoResolution(480, 854).passed, false);
  assert.equal(evaluateVideoResolution(540, 960).passed, false);

  assert.equal(
    computeOverallQcVerdict(true, [
      { key: 'shape', label: 'รูปทรง', passed: true, note: 'ตรง' },
      { key: 'label', label: 'ฉลาก', passed: false, note: 'ตัวอักษรเบลอ' },
    ]),
    false
  );
  assert.equal(
    computeOverallQcVerdict(true, [
      { key: 'shape', label: 'รูปทรง', passed: true, note: 'ตรง' },
      { key: 'label', label: 'ฉลาก', passed: true, note: 'คมชัด' },
    ]),
    true
  );
});

test('APL Free Access code validates and persists across sessions', () => {
  const mem = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => mem.get(k) ?? null,
    setItem: (k: string, v: string) => {
      mem.set(k, v);
    },
    removeItem: (k: string) => {
      mem.delete(k);
    },
  };

  assert.equal(validateAplCode('ab'), false);
  assert.equal(validateAplCode(DEFAULT_FREE_APL_CODE), true);

  const saved = saveAplPass(mockStorage, 'apl-free-2026', true);
  assert.equal(saved?.code, 'APL-FREE-2026');
  const loaded = loadAplPass(mockStorage);
  assert.equal(loaded?.code, 'APL-FREE-2026');
  assert.equal(loaded?.rememberForever, true);

  clearAplPass(mockStorage);
  assert.equal(loadAplPass(mockStorage), null);
});
