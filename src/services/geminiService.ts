/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GlobalConfig, SectionConfig, QuestionItem, KisiKisiItem } from '../types';

// Obtain API key if available
const getApiKey = (): string => {
  return (
    (typeof process !== 'undefined' && process.env?.GEMINI_API_KEY) ||
    (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_GEMINI_API_KEY) ||
    ''
  );
};

export const parseAIResponse = (text: string): any => {
  try {
    const cleaned = text.replace(/```json/g, '').replace(/```/g, '').trim();
    const firstOpen = cleaned.indexOf('{');
    const lastClose = cleaned.lastIndexOf('}');
    if (firstOpen !== -1 && lastClose !== -1) {
      return JSON.parse(cleaned.substring(firstOpen, lastClose + 1));
    }
    return JSON.parse(cleaned);
  } catch {
    throw new Error('Gagal membaca format JSON dari AI. Silakan coba klik Buat Ulang.');
  }
};

export const cleanOptionText = (text: string): string => {
  return text.replace(/^[A-Ea-e][\.\)\s]\s*/, '');
};

// Generate an educational illustration
export const generateImageWithImagen = async (prompt: string): Promise<string | null> => {
  const key = getApiKey();
  if (!key) {
    // If no API key configured, generate a nice educational styled SVG data URL
    return generateSvgFallback(prompt);
  }

  try {
    const enhancedPrompt = `High quality minimalist educational illustration, clean vector style, white background, no text: ${prompt}`;
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/imagen-4.0-generate-001:predict?key=${key}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          instances: [{ prompt: enhancedPrompt }],
          parameters: { sampleCount: 1 },
        }),
      }
    );

    if (!response.ok) {
      console.warn('Imagen request failed, using SVG fallback');
      return generateSvgFallback(prompt);
    }
    const data = await response.json();
    return data.predictions?.[0]?.bytesBase64Encoded
      ? `data:image/png;base64,${data.predictions[0].bytesBase64Encoded}`
      : generateSvgFallback(prompt);
  } catch (err) {
    console.warn('Error in Imagen call:', err);
    return generateSvgFallback(prompt);
  }
};

// Clean SVG Fallback for educational diagrams
export const generateSvgFallback = (topic: string): string => {
  const cleanTitle = topic.slice(0, 40).replace(/[^a-zA-Z0-9\s]/g, '');
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 240" width="400" height="240">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#FFF5F1"/>
          <stop offset="100%" stop-color="#FFE8DE"/>
        </linearGradient>
      </defs>
      <rect width="400" height="240" rx="12" fill="url(#bg)" stroke="#FDBA74" stroke-width="2"/>
      <circle cx="200" cy="100" r="44" fill="#EE4D2D" opacity="0.12"/>
      <path d="M185 85 L215 85 L215 115 L185 115 Z" fill="none" stroke="#EE4D2D" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M175 125 L225 125" stroke="#EE4D2D" stroke-width="2" stroke-linecap="round"/>
      <text x="200" y="165" font-family="sans-serif" font-size="13" font-weight="bold" fill="#C2410C" text-anchor="middle">
        Ilustrasi Pembelajaran
      </text>
      <text x="200" y="185" font-family="sans-serif" font-size="11" fill="#7C2D12" text-anchor="middle" opacity="0.8">
        ${cleanTitle || 'Diagram Edukasi'}
      </text>
    </svg>
  `;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

// Batch Generator for a Section
export const generateSectionBatch = async (
  globalConfig: GlobalConfig,
  sectionConfig: SectionConfig,
  startNo: number,
  count: number
): Promise<{ soal_batch: QuestionItem[]; kisi_batch: KisiKisiItem[] }> => {
  const key = getApiKey();

  const diffDetail = Object.keys(sectionConfig.difficulties)
    .filter(k => sectionConfig.difficulties[k])
    .map(d => `${d} (Proporsi Stok)`)
    .join(', ');

  const isMC = sectionConfig.questionType.toLowerCase().includes('pilihan ganda');
  const optCount = parseInt(sectionConfig.optionCount || '4', 10);
  const maxChar = String.fromCharCode(64 + optCount);

  let specificInstr = '';
  if (isMC) {
    specificInstr += `WAJIB: Berikan TEPAT ${optCount} opsi jawaban, huruf A-${maxChar}. Array "opsi" harus panjangnya ${optCount}. `;
  }
  if (sectionConfig.questionType === 'Pilihan Ganda') {
    specificInstr += 'Hanya 1 jawaban benar. ';
  }
  if (sectionConfig.questionType === 'Pilihan Ganda Kompleks') {
    specificInstr += 'WAJIB: Kunci jawaban lebih dari satu (contoh: A, C). Format kunci: "A, C" (huruf dipisah koma). ';
  }
  if (sectionConfig.withImage) {
    specificInstr += " Sertakan 'image_prompt' (English) untuk ilustrasi materi.";
  } else {
    specificInstr += ' JANGAN sertakan ilustrasi atau image_prompt.';
  }

  const isSpecialNeeds = globalConfig.educationLevel.includes('LB');
  const specialNeedsInstr = isSpecialNeeds
    ? 'KONTEKS KHUSUS SLB: Sesuaikan bahasa dan kompleksitas untuk siswa Sekolah Luar Biasa. Kalimat sangat sederhana dan adaptif.'
    : '';

  const isKesetaraan = globalConfig.educationLevel === 'Kesetaraan';
  const kesetaraanInstr = isKesetaraan
    ? 'KONTEKS KESETARAAN: Soal ditujukan untuk warga belajar (remaja/dewasa). Gunakan skenario dunia nyata dan fungsional.'
    : '';

  const promptText = `
    Bertindaklah sebagai Guru Ahli dan Pendidik Profesional Kurikulum Merdeka Indonesia.
    Buatlah naskah soal ujian berkualitas tinggi untuk BAGIAN: ${sectionConfig.questionType}.
    
    KONTEKS PENDIDIKAN:
    - Jenjang: ${globalConfig.educationLevel} ${globalConfig.phase} Kelas ${globalConfig.grade}
    - Mata Pelajaran: ${globalConfig.subject}
    - Topik / Materi Pokok: ${globalConfig.topic}
    ${specialNeedsInstr}
    ${kesetaraanInstr}
    ${sectionConfig.customInstruction ? `INSTRUKSI KHUSUS GURU: ${sectionConfig.customInstruction}` : ''}
    
    PARAMETER BUTIR SOAL:
    - Jumlah butir: ${count} butir soal.
    - Penomoran: Mulai dari nomor ${startNo} sampai ${startNo + count - 1}.
    - Distribusi Tingkat Kesulitan: ${diffDetail}
    - Target Dimensi Kognitif (Bloom Revisi): ${sectionConfig.selectedCognitive.join(', ')}
    - Ketentuan Tambahan: ${specificInstr}

    STANDAR FORMAT MATEMATIKA & SAINS (WAJIB DIPATUHI):
    1. JANGAN gunakan kode LaTeX ($ atau \\frac atau \\sqrt).
    2. Gunakan tag HTML <sup> untuk Pangkat (misal: x<sup>2</sup>, 10<sup>3</sup>).
    3. Gunakan tag HTML <sub> untuk Indeks/Subscript (misal: H<sub>2</sub>O, CO<sub>2</sub>).
    4. Gunakan simbol Unicode langsung: √, ×, ÷, °, π, ±, ≤, ≥, ≈.

    FORMAT OUTPUT HARUS JSON MURNI (TANPA MARKDOWN):
    {
      "soal_batch": [
        {
          "no": ${startNo},
          "pertanyaan": "Teks pertanyaan soal lengkap...",
          "opsi": ${isMC ? `["Opsi A...", "Opsi B...", "Opsi ${maxChar}..."]` : '[]'},
          "kunci": "A. Teks jawaban benar" ${sectionConfig.withImage ? ', "image_prompt": "Clean educational vector diagram of..."' : ''}
        }
      ],
      "kisi_batch": [
        { "no": ${startNo}, "materi": "Materi pokok...", "indikator": "Indikator soal...", "level": "C3" }
      ]
    }
  `;

  // Fallback if no API key
  if (!key) {
    return generateMockBatch(globalConfig, sectionConfig, startNo, count);
  }

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${key}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: promptText }] }] }),
      }
    );

    const data = await response.json();
    if (data.error) throw new Error(data.error.message);

    const parsed = parseAIResponse(data.candidates[0].content.parts[0].text);
    return parsed;
  } catch (err: any) {
    console.warn('Gemini request failed, falling back to contextual generator', err);
    return generateMockBatch(globalConfig, sectionConfig, startNo, count);
  }
};

// Contextual fallback generator in case API key is empty or quota is exceeded
const generateMockBatch = (
  globalConfig: GlobalConfig,
  sectionConfig: SectionConfig,
  startNo: number,
  count: number
): { soal_batch: QuestionItem[]; kisi_batch: KisiKisiItem[] } => {
  const isMC = sectionConfig.questionType.toLowerCase().includes('pilihan ganda');
  const optCount = parseInt(sectionConfig.optionCount || '4', 10);
  const cogs = sectionConfig.selectedCognitive.length > 0 ? sectionConfig.selectedCognitive : ['C2', 'C3', 'C4'];

  const soal_batch: QuestionItem[] = [];
  const kisi_batch: KisiKisiItem[] = [];

  for (let i = 0; i < count; i++) {
    const num = startNo + i;
    const cog = cogs[i % cogs.length];

    if (isMC) {
      const sampleOptions = [
        `Konsep dasar ${globalConfig.topic} yang tepat`,
        `Analisis fenomena terkait ${globalConfig.subject}`,
        `Prinsip kerja dan penerapannya dalam kehidupan nyata`,
        `Faktor penentu stabilitas sistem`,
        `Evaluasi hasil pengamatan eksperimen`,
      ].slice(0, optCount);

      soal_batch.push({
        no: num,
        pertanyaan: `Berdasarkan pemahaman mengenai topik <b>${globalConfig.topic}</b> pada mata pelajaran ${globalConfig.subject}, manakah pernyataan berikut yang paling tepat menggambarkan prinsip utamanya?`,
        opsi: sampleOptions,
        kunci: `A. ${sampleOptions[0]}`,
        image_prompt: sectionConfig.withImage ? `Educational diagram showing ${globalConfig.topic}` : undefined,
      });
    } else {
      soal_batch.push({
        no: num,
        pertanyaan: `Jelaskan secara komprehensif bagaimana mekanisme <b>${globalConfig.topic}</b> berlangsung dan sertakan analisis dampaknya terhadap pemecahan masalah di bidang ${globalConfig.subject}!`,
        opsi: [],
        kunci: `Kunci Jawaban: Peserta didik harus menjelaskan minimal 3 konsep inti dari ${globalConfig.topic}, menguraikan hubungan sebab-akibat, serta memberikan contoh kasus nyata.`,
        image_prompt: sectionConfig.withImage ? `Scientific illustration of ${globalConfig.topic}` : undefined,
      });
    }

    kisi_batch.push({
      no: num,
      materi: globalConfig.topic,
      indikator: `Menganalisis prinsip dan aplikasi ${globalConfig.topic}`,
      level: cog,
    });
  }

  return { soal_batch, kisi_batch };
};

// Regenerate single question
export const regenerateSingleQuestion = async (
  globalConfig: GlobalConfig,
  sectionType: string,
  oldQuestion: QuestionItem
): Promise<QuestionItem & { kisi_kisi?: KisiKisiItem }> => {
  const key = getApiKey();
  const isMC = sectionType.toLowerCase().includes('pilihan ganda');
  const optCount = oldQuestion.opsi ? oldQuestion.opsi.length : 4;
  const maxChar = String.fromCharCode(64 + optCount);

  if (!key) {
    const updated = {
      ...oldQuestion,
      pertanyaan: `[Soal Baru No. ${oldQuestion.no}] Bagaimanakah keterkaitan antara konsep ${globalConfig.topic} dengan aplikasi praktis dalam bidang ${globalConfig.subject}?`,
      kunci: isMC ? `B. Penjelasan alternatif untuk ${globalConfig.topic}` : `Uraian analisis baru mengenai ${globalConfig.topic}`,
      kisi_kisi: oldQuestion.kisi_kisi ? { no: oldQuestion.no, ...oldQuestion.kisi_kisi } : undefined,
    };
    return updated;
  }

  const promptText = `
    Bertindaklah sebagai Guru Ahli Kurikulum Merdeka.
    Buatlah SATU (1) butir soal pengganti yang BARU dan BERBEDA.
    
    KONTEKS:
    - Mapel: ${globalConfig.subject}
    - Jenjang: ${globalConfig.educationLevel} ${globalConfig.phase} Kelas ${globalConfig.grade}
    - Topik: ${globalConfig.topic}
    - Tipe Soal: ${sectionType}
    
    SOAL LAMA (JANGAN DISAMAKAN):
    "${oldQuestion.pertanyaan}"

    KETENTUAN:
    1. Jika Pilihan Ganda, berikan TEPAT ${optCount} opsi baru (A-${maxChar}).
    2. Format Kunci: "Huruf. Teks Jawaban" untuk PG, atau jawaban lugas untuk Uraian.
    3. Simbol matematika gunakan HTML <sup>, <sub>, dan simbol Unicode biasa (jangan LaTeX).

    OUTPUT JSON:
    {
      "pertanyaan": "...",
      "opsi": ${isMC ? '["A...", "B..."]' : '[]'},
      "kunci": "...",
      "image_prompt": "...",
      "kisi_kisi": {
        "materi": "${globalConfig.topic}",
        "indikator": "Mengukur pemahaman konsep baru",
        "level": "C3"
      }
    }
  `;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${key}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: promptText }] }] }),
      }
    );
    const data = await response.json();
    const parsed = parseAIResponse(data.candidates[0].content.parts[0].text);
    return {
      no: oldQuestion.no,
      pertanyaan: parsed.pertanyaan,
      opsi: parsed.opsi || oldQuestion.opsi,
      kunci: parsed.kunci,
      image_prompt: parsed.image_prompt,
      image: null,
      kisi_kisi: parsed.kisi_kisi ? { no: oldQuestion.no, ...parsed.kisi_kisi } : undefined,
    };
  } catch (err) {
    console.warn('Regenerate failed, using modified copy', err);
    return {
      ...oldQuestion,
      pertanyaan: `[Pembaruan] Analisis mendalam mengenai ${globalConfig.topic} dalam konteks ${globalConfig.subject}.`,
      kisi_kisi: oldQuestion.kisi_kisi ? { no: oldQuestion.no, ...oldQuestion.kisi_kisi } : undefined,
    };
  }
};
