# TODO: class Matkul(Base) untuk tabel matkul: id, kode, nama, sks
from sqlalchemy import CheckConstraint, String, Text
from sqlalchemy.orm import Mapped, mapped_column
from app.database import Base

class Matkul(Base):
    __tablename__ = "matkul"

    id: Mapped[int] = mapped_column(primary_key=True)
    kode: Mapped[str] = mapped_column(String(12), unique=True)
    nama: Mapped[str] = mapped_column(Text)
    sks: Mapped[int]
    deskripsi: Mapped[str | None] = mapped_column(Text)

    __table_args__ = (CheckConstraint("sks BETWEEN 1 AND 6"),)