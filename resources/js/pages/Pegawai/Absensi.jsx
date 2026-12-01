import React, { useEffect, useRef, useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import Webcam from 'react-webcam';
import {
    FiCamera,
    FiRefreshCw,
    FiCheckCircle,
    FiMapPin,
    FiExternalLink,
    FiInfo,
    FiClock,
} from 'react-icons/fi';
import GuruLayout from '@/components/guru-layout';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

// Koordinat sekolah hanya dipakai untuk info jarak (radius TIDAK mengunci presensi)
const SEKOLAH_LAT = -6.911144528139905;
const SEKOLAH_LNG = 107.33306286656926;
const RADIUS_INFO = 100; // meter

// Haversine: jarak dua koordinat dalam meter
function hitungJarak(lat1, lon1, lat2, lon2) {
    const R = 6371e3;
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;
    const a =
        Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
        Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    return Math.round(R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))));
}

export default function Absensi({ absenHariIni = {} }) {
    const webcamRef = useRef(null);

    const sudahMasuk = Boolean(absenHariIni?.sudah_masuk);
    const sudahPulang = Boolean(absenHariIni?.sudah_pulang);
    const presensiLengkap = sudahMasuk && sudahPulang;
    const tipeOtomatis = sudahMasuk && !sudahPulang ? 'pulang' : 'masuk';

    const { data, setData, post, processing, errors } = useForm({
        tipe_absen: tipeOtomatis,
        latitude: '',
        longitude: '',
        jarak: '',
        foto: '',
    });

    const [jarak, setJarak] = useState(null);
    const [pesanLokasi, setPesanLokasi] = useState('Mencari titik GPS perangkat...');
    const [gpsSiap, setGpsSiap] = useState(false);
    const [fotoUri, setFotoUri] = useState(null);

    // Live tracking lokasi: radius bebas, jarak hanya dicatat sebagai rekam jejak
    useEffect(() => {
        if (!navigator.geolocation) {
            setPesanLokasi('Browser tidak mendukung GPS');
            return;
        }

        const watchId = navigator.geolocation.watchPosition(
            (position) => {
                const lat = position.coords.latitude;
                const lng = position.coords.longitude;
                const d = hitungJarak(lat, lng, SEKOLAH_LAT, SEKOLAH_LNG);

                setJarak(d);
                setGpsSiap(true);
                setPesanLokasi(
                    d <= RADIUS_INFO
                        ? `Titik GPS terkunci (dalam radius, ${d} m dari sekolah)`
                        : `Titik GPS terkunci (luar radius, ${d} m dari sekolah)`,
                );
                setData((prev) => ({ ...prev, latitude: lat, longitude: lng, jarak: d }));
            },
            () => {
                setGpsSiap(false);
                setPesanLokasi('Gagal mengambil titik GPS. Pastikan izin lokasi aktif.');
            },
            { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
        );

        return () => navigator.geolocation.clearWatch(watchId);
    }, []);

    // Tipe absen dari query string (?tipe=pulang) bila masih valid
    useEffect(() => {
        const tipe = new URLSearchParams(window.location.search).get('tipe');
        if (tipe === 'pulang' && sudahMasuk && !sudahPulang) setData('tipe_absen', 'pulang');
        if (tipe === 'masuk' && !sudahMasuk) setData('tipe_absen', 'masuk');
    }, []);

    const pilihTipe = (tipe) => {
        if (tipe === 'masuk' && sudahMasuk) return;
        if (tipe === 'pulang' && (!sudahMasuk || sudahPulang)) return;
        setData('tipe_absen', tipe);
    };

    const ambilFoto = () => {
        const imageSrc = webcamRef.current?.getScreenshot();
        if (!imageSrc) return;
        setFotoUri(imageSrc);
        setData('foto', imageSrc);
    };

    const ulangFoto = () => {
        setFotoUri(null);
        setData('foto', '');
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/absensi');
    };

    const koordinatSiap = Boolean(data.latitude && data.longitude);
    const bisaKirim = koordinatSiap && Boolean(fotoUri) && !processing;

    return (
        <GuruLayout title="Presensi Harian">
            <Head title="Presensi Geoselfie - Portal SIPRES Guru" />

            <div className="max-w-5xl mx-auto space-y-3.5">
                {/* Header minimalis (tanpa hero banner biru) */}
                <div>
                    <h2 className="text-xl font-black tracking-tight text-slate-900 dark:text-white">
                        Presensi Harian Geoselfie
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                        Ambil swafoto dan pastikan titik GPS aktif sebelum mengirim data kehadiran.
                    </p>
                </div>

                {/* STATUS LENGKAP */}
                {presensiLengkap ? (
                    <Card className="rounded-2xl border-blue-200 bg-white shadow-none dark:border-blue-900 dark:bg-slate-900">
                        <CardContent className="p-4">
                            <div className="flex items-center gap-2">
                                <FiCheckCircle className="h-5 w-5 text-blue-700 dark:text-blue-300" />
                                <div>
                                    <p className="text-sm font-bold text-slate-800 dark:text-white">
                                        Presensi Hari Ini Lengkap
                                    </p>
                                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                        Kehadiran Anda sudah tercatat masuk dan pulang.
                                    </p>
                                </div>
                            </div>
                            <div className="mt-3 grid grid-cols-2 gap-2">
                                <div className="rounded-xl bg-slate-50 dark:bg-slate-800 px-3 py-2">
                                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Masuk</p>
                                    <p className="text-sm font-black text-blue-900 dark:text-blue-200 tabular-nums">
                                        {absenHariIni?.jam_masuk ?? '--:--'} WIB
                                    </p>
                                </div>
                                <div className="rounded-xl bg-slate-50 dark:bg-slate-800 px-3 py-2">
                                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Pulang</p>
                                    <p className="text-sm font-black text-blue-900 dark:text-blue-200 tabular-nums">
                                        {absenHariIni?.jam_keluar ?? '--:--'} WIB
                                    </p>
                                </div>
                            </div>
                            <Button
                                asChild
                                className="mt-3 w-full rounded-xl bg-blue-800 text-xs font-bold text-white hover:bg-blue-900"
                            >
                                <Link href="/kalender">Lihat Riwayat Presensi</Link>
                            </Button>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
                        {/* KOLOM KIRI: KAMERA */}
                        <div className="lg:col-span-7">
                            <Card className="h-full rounded-2xl border-slate-200 bg-white shadow-none dark:border-slate-800 dark:bg-slate-900">
                                <CardContent className="p-3.5">
                                    <div className="flex items-center justify-between gap-2 mb-2.5">
                                        <div className="flex items-center gap-2">
                                            <FiCamera className="h-4 w-4 text-blue-800 dark:text-blue-300" />
                                            <h3 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-white">
                                                Kamera Swafoto
                                            </h3>
                                        </div>
                                        <Badge variant="secondary" className="uppercase tracking-wider text-[10px] font-bold">
                                            Presensi {data.tipe_absen}
                                        </Badge>
                                    </div>

                                    <div className="relative aspect-4/3 rounded-xl overflow-hidden bg-slate-900 flex items-center justify-center border border-slate-200 dark:border-slate-800">
                                    {fotoUri ? (
                                        <img src={fotoUri} alt="Swafoto presensi" className="w-full h-full object-cover" />
                                    ) : (
                                        <Webcam
                                            audio={false}
                                            ref={webcamRef}
                                            screenshotFormat="image/jpeg"
                                            videoConstraints={{ facingMode: 'user' }}
                                            className="w-full h-full object-cover"
                                        />
                                    )}
                                </div>

                                <div className="mt-3">
                                    {!fotoUri ? (
                                        <Button
                                            type="button"
                                            onClick={ambilFoto}
                                            className="w-full h-10 bg-blue-800 hover:bg-blue-900 text-white font-bold rounded-xl text-xs"
                                        >
                                            <FiCamera className="h-4 w-4" /> Ambil Swafoto
                                        </Button>
                                    ) : (
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={ulangFoto}
                                            className="w-full h-10 font-bold rounded-xl text-xs"
                                        >
                                            <FiRefreshCw className="h-4 w-4" /> Ambil Ulang Swafoto
                                        </Button>
                                    )}
                                </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* KOLOM KANAN: PETA & FORM */}
                        <div className="lg:col-span-5 space-y-3.5">
                            {/* PETA OPENSTREETMAP */}
                            <Card className="rounded-2xl border-slate-200 bg-white shadow-none dark:border-slate-800 dark:bg-slate-900">
                                <CardContent className="p-3.5">
                                <div className="flex items-center gap-2 mb-2.5">
                                    <FiMapPin className="h-4 w-4 text-blue-800 dark:text-blue-300" />
                                    <h3 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-white">
                                        Titik Lokasi Anda
                                    </h3>
                                </div>

                                <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 relative h-44 sm:h-48">
                                    {koordinatSiap ? (
                                        <iframe
                                            title="Peta Lokasi Presensi"
                                            width="100%"
                                            height="100%"
                                            frameBorder="0"
                                            scrolling="no"
                                            marginHeight="0"
                                            marginWidth="0"
                                            loading="lazy"
                                            src={`https://www.openstreetmap.org/export/embed.html?bbox=${Number(data.longitude) - 0.005}%2C${Number(data.latitude) - 0.005}%2C${Number(data.longitude) + 0.005}%2C${Number(data.latitude) + 0.005}&layer=mapnik&marker=${data.latitude}%2C${data.longitude}`}
                                            className="w-full h-full"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 p-4 text-center">
                                            <FiMapPin className="h-7 w-7 mb-1.5 animate-bounce text-blue-600" />
                                            <p className="text-[11px] font-semibold">Sedang mencari sinyal GPS perangkat Anda...</p>
                                            <p className="text-[10px] text-slate-400 mt-0.5">
                                                Pastikan izin akses lokasi diizinkan pada browser.
                                            </p>
                                        </div>
                                    )}
                                </div>

                                <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px] mt-2 px-0.5">
                                    <span className="text-slate-500 dark:text-slate-400 font-mono">
                                        {koordinatSiap
                                            ? `${Number(data.latitude).toFixed(6)}, ${Number(data.longitude).toFixed(6)}`
                                            : '--, --'}
                                    </span>
                                    {koordinatSiap && (
                                        <a
                                            href={`https://www.google.com/maps?q=${data.latitude},${data.longitude}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-blue-700 dark:text-blue-300 hover:text-blue-900 font-semibold inline-flex items-center gap-1"
                                        >
                                            Buka di Google Maps
                                            <FiExternalLink className="h-3 w-3" />
                                        </a>
                                    )}
                                </div>

                                {/* INFO STATUS GPS (bukan error, radius bebas) */}
                                <Alert className="mt-2.5 rounded-xl border-blue-200 bg-blue-50/80 text-blue-900 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-200">
                                    <FiInfo className="h-4 w-4 text-blue-700 dark:text-blue-300" />
                                    <AlertTitle className="text-[11px] font-bold uppercase tracking-wider">
                                        Status GPS
                                    </AlertTitle>
                                    <AlertDescription className="text-xs">
                                        {pesanLokasi}
                                        {jarak !== null && ` (Jarak ke sekolah ± ${jarak} m)`}
                                    </AlertDescription>
                                </Alert>
                                </CardContent>
                            </Card>

                            {/* FORM KIRIM */}
                            <form
                                onSubmit={handleSubmit}
                                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5 shadow-xs"
                            >
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                                    Tipe Presensi
                                </p>
                                <div className="grid grid-cols-2 gap-2">
                                    <Button
                                        type="button"
                                        onClick={() => pilihTipe('masuk')}
                                        disabled={sudahMasuk}
                                        variant={data.tipe_absen === 'masuk' ? 'default' : 'outline'}
                                        className={`h-9 rounded-xl text-xs font-bold ${
                                            data.tipe_absen === 'masuk' ? 'bg-blue-800 hover:bg-blue-900 text-white' : ''
                                        }`}
                                    >
                                        Masuk
                                    </Button>
                                    <Button
                                        type="button"
                                        onClick={() => pilihTipe('pulang')}
                                        disabled={!sudahMasuk || sudahPulang}
                                        variant={data.tipe_absen === 'pulang' ? 'default' : 'outline'}
                                        className={`h-9 rounded-xl text-xs font-bold ${
                                            data.tipe_absen === 'pulang' ? 'bg-blue-800 hover:bg-blue-900 text-white' : ''
                                        }`}
                                    >
                                        Pulang
                                    </Button>
                                </div>

                                <div className="mt-2.5 flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400">
                                    <span className="inline-flex items-center gap-1">
                                        <FiClock className="h-3 w-3" />
                                        Masuk: {absenHariIni?.jam_masuk ?? '--:--'}
                                    </span>
                                    <span>Pulang: {absenHariIni?.jam_keluar ?? '--:--'}</span>
                                </div>

                                <Button
                                    type="submit"
                                    disabled={!bisaKirim}
                                    className="mt-2.5 w-full h-11 font-bold text-sm rounded-xl bg-blue-800 hover:bg-blue-900 text-white disabled:bg-slate-200 disabled:text-slate-400 dark:disabled:bg-slate-800 dark:disabled:text-slate-500"
                                >
                                    <FiCheckCircle className="h-4 w-4" />
                                    {processing ? 'Menyimpan Presensi...' : `Kirim Presensi ${data.tipe_absen.toUpperCase()}`}
                                </Button>

                                {!bisaKirim && !processing && (
                                    <p className="text-center text-[10px] text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                                        {!koordinatSiap && 'Menunggu titik GPS. '}
                                        {!fotoUri && 'Ambil swafoto terlebih dahulu. '}
                                    </p>
                                )}
                                {(errors.foto || errors.latitude || errors.longitude) && (
                                    <Alert variant="destructive" className="mt-1.5 rounded-xl">
                                        <AlertDescription className="text-center text-[10px] font-medium">
                                            {errors.foto || errors.latitude || errors.longitude}
                                        </AlertDescription>
                                    </Alert>
                                )}
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </GuruLayout>
    );
}
