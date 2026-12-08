from fastapi import Depends, FastAPI, HTTPException, Query, Response
from pydantic import BaseModel, ConfigDict, Field
from fastapi.middleware.cors import CORSMiddleware
from typing import Annotated
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Matkul

A = 14

app = FastAPI(title="API KRS")

# TODO tingkat 3: CORSMiddleware untuk http://localhost:3000
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Data sekarang disimpan di PostgreSQL (tabel matkul), bukan list Python.
def ke_dict(m: Matkul) -> dict:
    return {"kode": m.kode, "nama": m.nama, "sks": m.sks, "deskripsi": m.deskripsi}


@app.get("/")
def beranda():
    return {"pesan": "API KRS berjalan"}

# TODO 1: GET /matkul dengan query sks (opsional) dan batas (bawaan 5 + A)
@app.get("/matkul")
def daftar_matkul(sks: int | None = None, batas: Annotated[int, Query(ge=1)] = A,
                  db: Session = Depends(get_db)):
    q = select(Matkul).order_by(Matkul.kode).limit(batas)
    if sks is not None:
        q = q.where(Matkul.sks == sks)
    return [ke_dict(m) for m in db.scalars(q)]

# TODO 2: GET /matkul/{kode}, 404 bila tidak ada
@app.get("/matkul/{kode}")
def detail_matkul(kode: str, db: Session = Depends(get_db)):
    m = db.scalar(select(Matkul).where(Matkul.kode == kode))
    if m is None:
        raise HTTPException(status_code=404, detail=f"Mata kuliah {kode} tidak ditemukan")
    return ke_dict(m)
# TODO 3: model MatkulIn dan POST /matkul (201, 409 bila kode sudah ada)
class MatkulIn(BaseModel):
    kode: str = Field(pattern=r"^IF\d{2}-\d{5}$")  # contoh: IF25-22014
    nama: str = Field(min_length=3)
    sks: int = Field(ge=1, le=6)
    deskripsi: str | None = None


class MatkulOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)  # boleh dibuat dari objek ORM
    kode: str
    nama: str
    sks: int
    deskripsi: str | None = None

@app.post("/matkul", response_model=MatkulOut, status_code=201)
def tambah_matkul(data: MatkulIn, db: Session = Depends(get_db)):
    if db.scalar(select(Matkul).where(Matkul.kode == data.kode)):
        raise HTTPException(status_code=409, detail=f"Kode {data.kode} sudah ada")
    baru = Matkul(**data.model_dump())
    db.add(baru)
    db.commit()
    db.refresh(baru)
    return baru

@app.put("/matkul/{kode}", response_model=MatkulOut)
def ubah_matkul(kode: str, data: MatkulIn, db: Session = Depends(get_db)):
    m = db.scalar(select(Matkul).where(Matkul.kode == kode))
    if m is None:
        raise HTTPException(status_code=404, detail=f"Mata kuliah {kode} tidak ditemukan")
    if data.kode != kode and db.scalar(select(Matkul).where(Matkul.kode == data.kode)):
        raise HTTPException(status_code=409, detail=f"Kode {data.kode} sudah ada")
    for k, v in data.model_dump().items():
        setattr(m, k, v)
    db.commit()
    db.refresh(m)
    return m
# TODO 4: PUT /matkul/{kode} dan DELETE /matkul/{kode} (204)
@app.delete("/matkul/{kode}", status_code=204)
def hapus_matkul(kode: str, db: Session = Depends(get_db)):
    m = db.scalar(select(Matkul).where(Matkul.kode == kode))
    if m is None:
        raise HTTPException(status_code=404, detail=f"Mata kuliah {kode} tidak ditemukan")
    db.delete(m)
    db.commit()
    return Response(status_code=204)

@app.get("/halo/{nama}")
def halo(nama: str):
    return {"pesan": f"Halo, {nama}! Selamat datang di API KRS."}