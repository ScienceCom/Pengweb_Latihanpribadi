"use client";
import { useRef, useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
const MIN = 50;
const MAKS = 4900; // 4000 + 100 * A, A = 9 (samakan dengan main.py)

// TODO 3: textarea, tombol Ringkas (mati saat memuat), teks status dengan perkiraan waktu,
//         tombol Batalkan (AbortController), hasil berlabel "Dibuat AI" yang bisa diedit, pesan galat untuk 502
export default function Ringkas() {
  const [teks, setTeks] = useState("");
  const [memuat, setMemuat] = useState(false);
  const [hasil, setHasil] = useState(null); // { kategori }
  const [poin, setPoin] = useState(""); // isi textarea yang bisa diedit
  const [galat, setGalat] = useState("");
  const [dibatalkan, setDibatalkan] = useState(false);
  const kendali = useRef(null);

  const panjang = teks.trim().length;
  const bolehKirim = !memuat && panjang >= MIN && teks.length <= MAKS;

  async function ringkas() {
    if (!bolehKirim) return;
    kendali.current = new AbortController();
    setMemuat(true);
    setGalat("");
    setDibatalkan(false);
    setHasil(null);
    try {
      const r = await fetch(`${API}/ringkas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teks }),
        signal: kendali.current.signal,
      });
      if (!r.ok) throw new Error(String(r.status));
      const data = await r.json();
      setHasil({ kategori: data.kategori });
      setPoin(data.poin.join("\n"));
    } catch (e) {
      if (e.name === "AbortError") {
        setDibatalkan(true); // pembatalan bukan galat
      } else if (e.message === "502" || e.message === "503") {
        setGalat("Layanan AI sedang bermasalah atau jawabannya tidak valid. Coba lagi beberapa saat lagi.");
      } else if (e.message === "422") {
        setGalat(`Teks tidak valid. Isi antara ${MIN} dan ${MAKS} karakter.`);
      } else {
        setGalat("Gagal meringkas: server tidak dapat dihubungi. Periksa koneksi lalu coba lagi.");
      }
    } finally {
      setMemuat(false);
    }
  }

  function batal() {
    kendali.current?.abort();
  }

  return (
    <main style={{ maxWidth: 720, margin: "0 auto", padding: 16, fontFamily: "sans-serif" }}>
      <h1>Ringkas pengumuman</h1>

      <label htmlFor="teks">Teks pengumuman</label>
      <textarea
        id="teks"
        rows={10}
        style={{ display: "block", width: "100%", marginTop: 4 }}
        value={teks}
        onChange={(e) => setTeks(e.target.value)}
        disabled={memuat}
        placeholder="Tempel pengumuman di sini..."
      />
      <small>
        {teks.length}/{MAKS} karakter (minimal {MIN})
      </small>

      <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
        <button onClick={ringkas} disabled={!bolehKirim}>
          {memuat ? "Meringkas..." : "Ringkas"}
        </button>
        {memuat && (
          <button onClick={batal} type="button">
            Batalkan
          </button>
        )}
      </div>

      {memuat && (
        <p role="status">Meringkas, biasanya 5 sampai 15 detik...</p>
      )}
      {dibatalkan && <p role="status">Peringkasan dibatalkan.</p>}
      {galat && (
        <p role="alert" style={{ color: "#b00020" }}>
          {galat}
        </p>
      )}

      {hasil && (
        <section aria-label="Hasil ringkasan" style={{ marginTop: 16 }}>
          <p>
            <strong>Dibuat AI, periksa sebelum dipakai.</strong>{" "}
            <span style={{ background: "#e0e7ff", padding: "2px 8px", borderRadius: 8 }}>
              {hasil.kategori}
            </span>
          </p>
          <label htmlFor="poin">Ringkasan (satu poin per baris, bisa diedit)</label>
          <textarea
            id="poin"
            rows={5}
            style={{ display: "block", width: "100%", marginTop: 4 }}
            value={poin}
            onChange={(e) => setPoin(e.target.value)}
          />
        </section>
      )}
    </main>
  );
}
