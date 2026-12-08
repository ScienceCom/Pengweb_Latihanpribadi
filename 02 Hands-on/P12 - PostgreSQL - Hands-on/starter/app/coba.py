from sqlalchemy import select
from app.database import get_db
from app.models import Matkul

db = next(get_db())  # ambil Session dari dependency yang sama dengan FastAPI

# cetak mata kuliah ber-SKS 3 urut nama 
hasil = db.scalars(select(Matkul).where(Matkul.sks == 3).order_by(Matkul.nama))
for m in hasil:
    print(m.kode, m.nama, m.sks)

db.close()

# tambah satu mata kuliah (hanya bila kodenya belum ada)
if db.scalar(select(Matkul).where(Matkul.kode == "IF25-22078")) is None:
    db.add(Matkul(kode="IF25-30001", nama="Kecerdasan Buatan", sks=3))
    db.commit()
    print("Mata kuliah baru ditambahkan.")
else:
    print("Mata kuliah sudah ada, tidak ditambah lagi.")