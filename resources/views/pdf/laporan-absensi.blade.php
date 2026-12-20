<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <style>
        @page { margin: 12mm; }
        body { font-family: DejaVu Sans, sans-serif; font-size: 8pt; color: #0f172a; }
        .header { text-align: center; margin-bottom: 12px; }
        .header h1 { font-size: 14pt; margin: 0 0 2px; color: #1e40af; }
        .header p { margin: 0; font-size: 8.5pt; color: #475569; }
        h2 { font-size: 10pt; margin: 10px 0 4px; color: #1e293b; }
        table { width: 100%; border-collapse: collapse; }
        th, td { border: 1px solid #94a3b8; padding: 3px 4px; text-align: left; vertical-align: middle; }
        th { background: #1e40af; color: #fff; font-size: 7.5pt; }
        tr:nth-child(even) td { background: #f8fafc; }
        .ringkasan td { background: #eff6ff; font-weight: bold; text-align: center; }
        .ringkasan th { text-align: center; }
        .meta { margin-top: 12px; font-size: 7.5pt; color: #64748b; }
        .sub { color: #64748b; font-size: 6.8pt; }
        .mono { font-family: DejaVu Sans Mono, monospace; font-size: 6.8pt; }
        .foto { text-align: center; width: 52px; }
        .foto img { width: 44px; height: auto; border-radius: 3px; }
        .kosong { color: #94a3b8; text-align: center; }
        .status { font-weight: bold; }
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
                <th>Guru</th>
                <th>Masuk</th>
                <th>Pulang</th>
                <th>Status</th>
                <th>Foto Masuk</th>
                <th>Foto Pulang</th>
                <th>Jarak (m)</th>
                <th>Koordinat GPS</th>
            </tr>
        </thead>
        <tbody>
            @forelse($rows as $row)
                @php
                    $fotoIn = $row->foto_in
                        ? str_replace('\\', '/', \Illuminate\Support\Facades\Storage::disk('public')->path($row->foto_in))
                        : null;
                    $fotoOut = $row->foto_out
                        ? str_replace('\\', '/', \Illuminate\Support\Facades\Storage::disk('public')->path($row->foto_out))
                        : null;
                @endphp
                <tr>
                    <td>{{ \Carbon\Carbon::parse($row->tgl_absen)->format('d/m/Y') }}</td>
                    <td>
                        <strong>{{ $row->pegawai?->nama_lengkap ?? '-' }}</strong><br>
                        <span class="sub">{{ $row->nip }} &middot; {{ $row->pegawai?->jabatan ?? '-' }}</span>
                    </td>
                    <td class="mono">{{ $row->jam_masuk ? substr($row->jam_masuk, 0, 5) : '-' }}</td>
                    <td class="mono">{{ $row->jam_keluar ? substr($row->jam_keluar, 0, 5) : '-' }}</td>
                    <td class="status">{{ $row->status }}</td>
                    <td class="foto">
                        @if($fotoIn && is_file($fotoIn))
                            <img src="{{ $fotoIn }}" alt="Foto masuk">
                        @else
                            <span class="kosong">-</span>
                        @endif
                    </td>
                    <td class="foto">
                        @if($fotoOut && is_file($fotoOut))
                            <img src="{{ $fotoOut }}" alt="Foto pulang">
                        @else
                            <span class="kosong">-</span>
                        @endif
                    </td>
                    <td class="mono">{{ $row->jarak_in ?? '-' }} / {{ $row->jarak_out ?? '-' }}</td>
                    <td class="mono">
                        {{ $row->location_in ?? '-' }}<br>
                        {{ $row->location_out ?? '-' }}
                    </td>
                </tr>
            @empty
                <tr><td colspan="9" style="text-align:center;">Tidak ada data presensi pada periode ini.</td></tr>
            @endforelse
        </tbody>
    </table>

    <p class="meta">Dicetak pada {{ now()->translatedFormat('d F Y H:i') }} WIB &middot; SIPRES Guru</p>
</body>
</html>
