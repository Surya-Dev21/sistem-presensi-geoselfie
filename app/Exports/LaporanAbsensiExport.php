<?php

namespace App\Exports;

use Illuminate\Support\Enumerable;
use Illuminate\Support\Facades\Storage;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithEvents;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithStyles;
use Maatwebsite\Excel\Events\AfterSheet;
use PhpOffice\PhpSpreadsheet\Worksheet\Drawing;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class LaporanAbsensiExport implements FromCollection, ShouldAutoSize, WithEvents, WithHeadings, WithMapping, WithStyles
{
    public function __construct(
        private $rows,
        private string $judulSheet = 'Laporan Absensi'
    ) {}

    public function collection(): Enumerable
    {
        return $this->rows instanceof Enumerable
            ? $this->rows
            : collect($this->rows);
    }

    public function title(): string
    {
        return $this->judulSheet;
    }

    public function headings(): array
    {
        return [
            'Tanggal',
            'NIP',
            'Nama Guru',
            'Jabatan',
            'Jam Masuk',
            'Jam Pulang',
            'Status',
            'Jarak Masuk (m)',
            'Jarak Pulang (m)',
            'Lokasi Masuk',
            'Lokasi Pulang',
            'Foto Masuk',
            'Foto Pulang',
        ];
    }

    public function map($row): array
    {
        return [
            optional($row->tgl_absen)->format('Y-m-d') ?? (string) $row->tgl_absen,
            $row->nip,
            $row->pegawai?->nama_lengkap ?? '',
            $row->pegawai?->jabatan ?? '',
            $row->jam_masuk ? substr($row->jam_masuk, 0, 5) : '-',
            $row->jam_keluar ? substr($row->jam_keluar, 0, 5) : '-',
            $row->status,
            $row->jarak_in ?? '-',
            $row->jarak_out ?? '-',
            $row->location_in ?? '-',
            $row->location_out ?? '-',
            '', // kolom gambar foto masuk
            '', // kolom gambar foto pulang
        ];
    }

    public function styles(Worksheet $sheet): array
    {
        return [
            1 => ['font' => ['bold' => true, 'color' => ['rgb' => 'FFFFFF']], 'fill' => ['fillType' => 'solid', 'startColor' => ['rgb' => '1E40AF']]],
        ];
    }

    public function registerEvents(): array
    {
        return [
            AfterSheet::class => function (AfterSheet $event) {
                $sheet = $event->sheet->getDelegate();
                $rowIndex = 2;

                foreach ($this->collection() as $row) {
                    $sheet->getRowDimension($rowIndex)->setRowHeight(32);

                    $this->tempelFoto($sheet, $row->foto_in ?? null, 'L', $rowIndex, 'Foto Masuk '.$rowIndex);
                    $this->tempelFoto($sheet, $row->foto_out ?? null, 'M', $rowIndex, 'Foto Pulang '.$rowIndex);

                    $rowIndex++;
                }

                foreach (['L', 'M'] as $kolom) {
                    $sheet->getColumnDimension($kolom)->setWidth(8);
                }
            },
        ];
    }

    // Sisipkan foto sebagai gambar di sel tertentu (dilewati jika file tidak ada).
    private function tempelFoto(Worksheet $sheet, ?string $path, string $kolom, int $baris, string $nama): void
    {
        if (! $path || ! Storage::disk('public')->exists($path)) {
            return;
        }

        $drawing = new Drawing;
        $drawing->setName($nama);
        $drawing->setDescription($nama);
        $drawing->setPath(Storage::disk('public')->path($path));
        $drawing->setResizeProportional(true);
        $drawing->setHeight(38);
        $drawing->setOffsetX(4);
        $drawing->setOffsetY(3);
        $drawing->setCoordinates($kolom.$baris);
        $drawing->setWorksheet($sheet);
    }
}
