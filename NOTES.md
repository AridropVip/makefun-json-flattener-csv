# NOTES

- Judul entry usulan: **Dotted CSV, No Drama**
- Repo GitHub usulan: `AridropVip/makefun-json-flattener-csv`
- Entrypoint: `main.ts` (deliverables: main.ts; RULES menegaskan main.ts,
  bukan main.mjs), membaca `/input/<id>.in`, menulis `/output/<id>.out`;
  fallback stdin/stdout untuk tes lokal.
- Deadline: 2026-12-19 11:00 WIB

## Spec ringkas
- Array objek JSON (nesting maks 32, maks 4 MiB) menjadi CSV: objek
  bersarang diratakan dengan kunci titik, array tetap JSON kompak
  (JSON.stringify), null/missing menjadi sel kosong, objek kosong tidak
  menghasilkan kolom, kolom unik terurut leksikografis UTF-16 (sort
  default JS), urutan baris dipertahankan, quoting persis bila field
  mengandung koma, kutip ganda, LF, atau CR dengan kutip digandakan.
  Angka/boolean memakai String(value) JS (1e+21, 1e-7, dst).
- Baris dirakit sebagai array string lalu satu join; peta baris
  Object.create(null) aman untuk kunci __proto__/constructor.
- Deterministik, Node stdlib saja.

## Validasi (draft sendiri)
- Contoh brief menghasilkan persis:
  `active,id,user.age,user.name` / `,1,30,Ada` / `true,2,,"Bob, Jr."`.
- `[]` menghasilkan satu LF; `[{}, {"a":{}, "b":{"c":{}}}]` menghasilkan
  tiga LF (header kosong + dua baris kosong).
- 300 baris acak (kunci __proto__/constructor/é/emoji/koma/kutip/spasi,
  nilai array bersarang, string berkoma/kutip/LF/CR/tab, null, boolean,
  float) dibandingkan implementasi referensi Python independen dengan
  sort UTF-16: output identik byte-for-byte (86.652 bytes). Satu-satunya
  selisih yang sempat muncul adalah urutan kunci integer di dalam array
  objek, dan itu perilaku JSON.stringify JS yang benar.
- Angka spesial: 1e21, 0.000001, 1e-7, 9007199254740991 tercetak persis
  format JS; objek kosong dan null menjadi sel kosong.
- Timing lokal: input 1,68 MB / 9.000 baris nested: 1,22-1,28 detik per
  run termasuk start Node di CPU lokal berbagi (cap hidden 1,5 detik;
  reference di grader 0,26-0,33 detik menurut RULES, jadi margin di
  grader diperkirakan jauh lebih besar).

## Hambatan
- Timing lokal tidak mewakili grader; tidak ada grade-local yang
  dijalankan sesuai batas keamanan tugas.
