<?php

use App\Models\Absensi;
use App\Models\Admin;
use App\Models\Pegawai;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;

uses(RefreshDatabase::class);

// Nama helper sengaja unik agar tidak bentrok dengan file tes lain.
function adminLaporanUji(): Admin
{
    return Admin::create([
        'name' => 'Admin Laporan',
        'email' => 'admin-laporan@example.test',
        'password' => bcrypt('password'),
    ]);
}

function guruLaporanUji(): Pegawai
{
    return Pegawai::create([
        'nip' => '199505052021011005',
        'nama_lengkap' => 'Ratna Lestari',
        'jabatan' => 'Guru Mapel',
        'jenis_kelamin' => 'P',
        'no_hp' => '081200000555',
        'email' => 'ratna-laporan@example.test',
        'password' => bcrypt('password'),
    ]);
}

// JPEG 1x1 minimal yang valid (dibaca getimagesize tanpa butuh GD).
function jpegMiniLaporan(): string
{
    return base64_decode(
        '/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0a'
        .'HBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAALCAABAAEBAREA/8QAFAABAAAAAAAA'
        .'AAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AVN//2Q=='
    );
}

function absensiLaporanUji(Pegawai $guru): Absensi
{
    return Absensi::create([
        'nip' => $guru->nip,
        'tgl_absen' => now('Asia/Jakarta')->toDateString(),
        'jam_masuk' => '07:05:00',
        'jam_keluar' => '15:30:00',
        'status' => 'Hadir',
        'location_in' => '-6.901234,107.612345',
        'location_out' => '-6.901500,107.612500',
        'jarak_in' => 12,
        'jarak_out' => 15,
        'foto_in' => 'absensi/uji_masuk.jpg',
        'foto_out' => 'absensi/uji_pulang.jpg',
    ]);
}

test('halaman laporan menyertakan url bukti foto masuk dan pulang', function () {
    Storage::fake('public');
    $admin = adminLaporanUji();
    $guru = guruLaporanUji();

    Storage::disk('public')->put('absensi/uji_masuk.jpg', jpegMiniLaporan());
    Storage::disk('public')->put('absensi/uji_pulang.jpg', jpegMiniLaporan());
    absensiLaporanUji($guru);

    $bulan = now('Asia/Jakarta')->month;
    $tahun = now('Asia/Jakarta')->year;

    $this->actingAs($admin, 'admin')
        ->get("/admin/laporan?bulan={$bulan}&tahun={$tahun}")
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Admin/Laporan')
            ->has('laporan.data', 1)
            ->where('laporan.data.0.foto_in_url', fn ($url) => is_string($url) && str_contains($url, 'absensi/uji_masuk.jpg'))
            ->where('laporan.data.0.foto_out_url', fn ($url) => is_string($url) && str_contains($url, 'absensi/uji_pulang.jpg'))
            ->where('laporan.data.0.location_in', '-6.901234,107.612345')
            ->where('laporan.data.0.pegawai.nama_lengkap', 'Ratna Lestari'));
});

test('url foto null jika guru belum punya bukti foto', function () {
    Storage::fake('public');
    $admin = adminLaporanUji();
    $guru = guruLaporanUji();

    Absensi::create([
        'nip' => $guru->nip,
        'tgl_absen' => now('Asia/Jakarta')->toDateString(),
        'jam_masuk' => '07:00:00',
        'status' => 'Hadir',
    ]);

    $bulan = now('Asia/Jakarta')->month;
    $tahun = now('Asia/Jakarta')->year;

    $this->actingAs($admin, 'admin')
        ->get("/admin/laporan?bulan={$bulan}&tahun={$tahun}")
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('laporan.data.0.foto_in_url', null)
            ->where('laporan.data.0.foto_out_url', null));
});

test('ekspor pdf dan excel laporan berhasil dengan bukti foto', function () {
    Storage::fake('public');
    $admin = adminLaporanUji();
    $guru = guruLaporanUji();

    Storage::disk('public')->put('absensi/uji_masuk.jpg', jpegMiniLaporan());
    Storage::disk('public')->put('absensi/uji_pulang.jpg', jpegMiniLaporan());
    absensiLaporanUji($guru);

    $bulan = now('Asia/Jakarta')->month;
    $tahun = now('Asia/Jakarta')->year;

    foreach (['pdf', 'excel'] as $format) {
        $this->actingAs($admin, 'admin')
            ->get("/admin/laporan/export?bulan={$bulan}&tahun={$tahun}&format={$format}")
            ->assertOk();
    }
});
