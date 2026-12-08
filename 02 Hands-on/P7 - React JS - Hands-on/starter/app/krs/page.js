"use client";
import { useEffect, useState } from "react";

const API = "http://localhost:8000";
const KOSONG = { kode: "", nama: "", sks: "" };

export default function Krs() {
  const [matkul, setMatkul] = useState([]);
  const [status, setStatus] = useState("memuat"); // memuat | siap | gagal
  const [form, setForm] = useState(KOSONG);
  const [galat, setGalat] = useState({}); // { kode: "...", nama: "...", sks: "..." }
  const [pesan, setPesan] = useState("");

  async function muat() {
    try {
      const res = await fetch(`${API}/matkul`);
      if (!res.ok) throw new Error(res.status);
      setMatkul(await res.json());
      setStatus("siap");
    } catch {
      setStatus("gagal");
    }
  }

  useEffect(() => {
    muat();
  }, []);

  function ubah(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function kirim(e) {
    e.preventDefault();
    setGalat({});
    setPesan("");
    try {
      const res = await fetch(`${API}/matkul`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kode: form.kode,
          nama: form.nama,
          sks: form.sks === "" ? null : Number(form.sks),
        }),
      });
      if (res.status === 422) {
        // detail: [{ loc: ["body", "sks"], msg: "..." }, ...]
        const { detail } = await res.json();
        const peta = {};
        for (const d of detail) peta[d.loc[d.loc.length - 1]] = d.msg;
        setGalat(peta);
        return;
      }
      if (res.status === 409) {
        const { detail } = await res.json();
        setGalat({ kode: detail });
        return;
      }
      if (!res.ok) throw new Error(res.status);
      const baru = await res.json();
      setMatkul([...matkul, baru]);
      setForm(KOSONG);
      setPesan(`Berhasil menambah ${baru.kode} (201)`);
    } catch {
      setPesan("Gagal terhubung ke server");
    }
  }

  return (
    <main>
      <h1>KRS</h1>

      {status === "memuat" && <p>Memuat mata kuliah...</p>}
      {status === "gagal" && <p role="alert">Gagal memuat data. Cek server FastAPI & CORS.</p>}
      {status === "siap" && (
        <table border="1" cellPadding="6">
          <thead>
            <tr><th>Kode</th><th>Nama</th><th>SKS</th></tr>
          </thead>
          <tbody>
            {matkul.map((m) => (
              <tr key={m.kode}><td>{m.kode}</td><td>{m.nama}</td><td>{m.sks}</td></tr>
            ))}
          </tbody>
        </table>
      )}

      <h2>Tambah mata kuliah</h2>
      <form onSubmit={kirim} noValidate>
        {[
          ["kode", "Kode (IF25-22014)", "text"],
          ["nama", "Nama", "text"],
          ["sks", "SKS", "number"],
        ].map(([nama, label, tipe]) => (
          <p key={nama}>
            <label>
              {label}<br />
              <input name={nama} type={tipe} value={form[nama]} onChange={ubah} />
            </label>
            {galat[nama] && <span role="alert"><br />{galat[nama]}</span>}
          </p>
        ))}
        <button type="submit">Tambah</button>
      </form>
      {pesan && <p style={{ color: "green" }}>{pesan}</p>}
    </main>
  );
}