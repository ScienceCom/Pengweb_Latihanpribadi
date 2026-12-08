-- Tambahkan diri ke tabel mahasiswa, ambil 3 mata kuliah
INSERT INTO mahasiswa (nim, nama) VALUES ('123140129', 'Falih Faiq Fadhlurrahman');

INSERT INTO krs (mahasiswa_id, matkul_id, semester)
SELECT m.id, k.id, 3
FROM mahasiswa m, matkul k
WHERE m.nim = '123140129'
  AND k.kode IN ('IF25-22014', 'IF25-21012', 'IF25-21020');

-- Cek hasil
SELECT * FROM krs WHERE mahasiswa_id = (SELECT id FROM mahasiswa WHERE nim = '123140129');

-- KRS lengkap semester 3 JOIN tiga tabel
SELECT mhs.nama AS mahasiswa, mk.nama AS matkul, mk.sks
FROM krs
JOIN mahasiswa mhs ON mhs.id = krs.mahasiswa_id
JOIN matkul mk     ON mk.id  = krs.matkul_id
WHERE krs.semester = 3
ORDER BY mhs.nama, mk.nama;

-- Total SKS per mahasiswa yang di atas 6 GROUP BY dan HAVING
SELECT mhs.nama AS mahasiswa, SUM(mk.sks) AS total_sks
FROM krs
JOIN mahasiswa mhs ON mhs.id = krs.mahasiswa_id
JOIN matkul mk     ON mk.id  = krs.matkul_id
GROUP BY mhs.id, mhs.nama
HAVING SUM(mk.sks) > 6
ORDER BY total_sks DESC, mhs.nama;