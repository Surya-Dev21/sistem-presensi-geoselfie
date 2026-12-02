<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <style>
        body { font-family: DejaVu Sans, sans-serif; font-size: 9pt; color: #0f172a; }
        .header { text-align: center; margin-bottom: 14px; }
        .header h1 { font-size: 14pt; margin: 0 0 2px; color: #1e40af; }
        .header p { margin: 0; font-size: 9pt; color: #475569; }
        h2 { font-size: 11pt; margin: 10px 0 4px; }
        table { width: 100%; border-collapse: collapse; }
        th, td { border: 1px solid #94a3b8; padding: 4px 5px; text-align: left; }
        th { background: #1e40af; color: #fff; font-size: 8.5pt; }
        tr:nth-child(even) td { background: #f1f5f9; }
        .ringkasan td { background: #eff6ff; }
        .meta { margin-top: 12px; font-size: 8pt; color: #64748b; }
    </style>
</head>
<body>
    <div class="header">
        <h1>SMK Pembangunan Bandung Barat</h1>
        <p>SIPRES Guru &middot; Sistem Presensi Geo-Selfie</p>
        <h2>LAPORAN PRESENSI GURU &middot; {{ $periode }}</h2>
    </div>

    @if($cari)
        <p>Pencarian: <strong>{{ $cari }}</strong></p>
    @endif

    <h2>Rekapitulasi Status</h2>
    <table class="ringkasan">
        <tr>
            <th>Total Hadir</th>
            <th>Total Izin</th>
            <th>Total Sakit</th>
            <th>Total Alpa</th>
        </tr>
        <tr>
            <td>{{ $statistik['total_hadir'] }}</td>
            <td>{{ $statistik['total_izin'] }}</td>
            <td>{{ $statistik['total_sakit'] }}</td>
            <td>{{ $statistik['total_alpa'] }}</td>
        </tr>
    </table>

    <h2>Rincian Presensi ({{ $rows->count() }} baris)</h2>
    <table>
        <thead>
            <tr>
                <th>Tanggal</th>
                <th>NIP</th>
                <th>Nama Guru</th>
                <th>Jabatan</th>
                <th>Masuk</th>
                <th>Pulang</th>
                <th>Status</th>
                <th>Jarak M (m)</th>
                <th>Jarak P (m)</th>
                
            </tr>
        </thead>
        <tbody>
            @forelse($rows as $row)
                <tr>
                    <td>{{ \Carbon\Carbon::parse($row->tgl_absen)->format('d/m/Y') }}</td>
                    <td>{{ $row->nip }}</td>
                    <td>{{ $row->pegawai?->nama_lengkap ?? '-' }}</td>
                    <td>{{ $row->pegawai?->jabatan ?? '-' }}</td>
                    <td>{{ $row->jam_masuk ? substr($row->jam_masuk, 0, 5) : '-' }}</td>
                    <td>{{ $row->jam_keluar ? substr($row->jam_keluar, 0, 5) : '-' }}</td>
                    <td>{{ $row->status }}</td>
                    <td>{{ $row->jarak_in ?? '-' }}</td>
                    <td>{{ $row->jarak_out ?? '-' }}</td>
                    
                </tr>
            @empty
                <tr><td colspan="9" style="text-align:center;">Tidak ada data presensi pada periode ini.</td></tr>
            @endforelse
        </tbody>
    </table>

    <p class="meta">Dicetak pada {{ now()->translatedFormat('d F Y H:i') }} WIB &middot; SIPRES Guru</p>
</body>
</html>
