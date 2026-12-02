<?php

namespace App\Exports;

use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithStyles;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class LaporanAbsensiExport implements FromCollection, WithHeadings, WithMapping, ShouldAutoSize, WithStyles
{
    public function __construct(
        private $rows,
        private string $judulSheet = 'Laporan Absensi'
    ) {}

    public function collection(): \Illuminate\Support\Enumerable
    {
        return $this->rows instanceof \Illuminate\Support\Enumerable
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
        ];
    }

    public function styles(Worksheet $sheet): array
    {
        return [
            1 => ['font' => ['bold' => true, 'color' => ['rgb' => 'FFFFFF']], 'fill' => ['fillType' => 'solid', 'startColor' => ['rgb' => '1E40AF']]],
        ];
    }
}
