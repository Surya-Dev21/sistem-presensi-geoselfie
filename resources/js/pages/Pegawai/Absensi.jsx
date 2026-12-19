import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import Webcam from 'react-webcam';
import 'leaflet/dist/leaflet.css';
import {
    FiAlertTriangle,
    FiCamera,
    FiCheck,
    FiCheckCircle,
    FiCopy,
    FiCrosshair,
    FiExternalLink,
    FiLogIn,
    FiLogOut,
    FiMapPin,
    FiMinus,
    FiMove,
    FiPlus,
    FiRefreshCw,
    FiX,
} from 'react-icons/fi';
import GuruLayout from '@/components/guru-layout';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

// Koordinat sekolah hanya dipakai untuk info jarak (radius TIDAK mengunci presensi)
const SEKOLAH_LAT = -6.911144528139905;
const SEKOLAH_LNG = 107.33306286656926;
const RADIUS_INFO = 100; // meter
const NAMA_SEKOLAH = 'SMK Pembangunan Bandung Barat';

// Tile peta: tanpa key memakai OpenStreetMap; jika VITE_CARTO_KEY diisi di .env memakai CARTO
const CARTO_KEY = import.meta.env.VITE_CARTO_KEY;

const TILE_TERANG = CARTO_KEY
    ? `https://basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png?key=${CARTO_KEY}`
    : 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const TILE_GELAP = CARTO_KEY
    ? `https://basemaps.cartocdn.com/rastertiles/dark_all/{z}/{x}/{y}{r}.png?key=${CARTO_KEY}`
    : TILE_TERANG;
const TILE_ATRIBUSI = CARTO_KEY
    ? '&copy; OpenStreetMap contributors &copy; CARTO'
    : '&copy; OpenStreetMap contributors';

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

function menitDariJam(jam) {
    if (!jam || !/^\d{1,2}[:.]\d{2}/.test(jam)) return null;
    const [h, m] = jam.split(/[:.]/);
    return Number(h) * 60 + Number(m);
}

function formatDurasi(masuk, keluar) {
    const a = menitDariJam(masuk);
    const b = menitDariJam(keluar);
    if (a === null || b === null || b < a) return null;
    const total = b - a;
    return `${Math.floor(total / 60)} jam ${total % 60} menit`;
}

function infoAkurasi(meter) {
    if (meter === null || meter === undefined) return { teks: 'Belum ada', warna: 'text-slate-500 dark:text-slate-400' };
    if (meter <= 20) return { teks: 'Baik', warna: 'text-emerald-600 dark:text-emerald-400' };
    if (meter <= 50) return { teks: 'Cukup', warna: 'text-amber-600 dark:text-amber-400' };
    return { teks: 'Rendah', warna: 'text-rose-600 dark:text-rose-400' };
}

function pesanGpsError(error) {
    if (error?.code === 1) return 'Izin lokasi ditolak. Aktifkan izin lokasi untuk situs ini di pengaturan browser.';
    if (error?.code === 2) return 'Sinyal GPS tidak tersedia. Pindah ke area terbuka lalu coba lagi.';
    if (error?.code === 3) return 'Pencarian GPS terlalu lama. Coba lagi.';
    return 'Gagal mengambil titik GPS. Coba lagi.';
}

/* ------------------------------------------------------------------ */
/* Peta interaktif (Leaflet + tile CARTO, mengikuti mode terang/gelap) */
/* ------------------------------------------------------------------ */
function PetaLokasi({ posisi, akurasi, jarak, status, pesan, onCobaLagi }) {
    const elRef = useRef(null);
    const petaRef = useRef(null);
    const leafletRef = useRef(null);
    const lapisRef = useRef({});
    const sudahFitRef = useRef(false);

    const [siap, setSiap] = useState(false);
    const [gelap, setGelap] = useState(false);
    const [layarSentuh] = useState(
        () => typeof window !== 'undefined' && Boolean(window.matchMedia?.('(pointer: coarse)').matches),
    );
    // Di layar sentuh, geser peta dikunci supaya tidak mengganggu scroll halaman
    const [geserAktif, setGeserAktif] = useState(!layarSentuh);

    const dalamRadius = jarak !== null && jarak <= RADIUS_INFO;

    // Ikuti mode gelap (class "dark" pada <html>)
    useEffect(() => {
        const root = document.documentElement;
        const baca = () => setGelap(root.classList.contains('dark'));
        baca();
        const pengamat = new MutationObserver(baca);
        pengamat.observe(root, { attributes: true, attributeFilter: ['class'] });
        return () => pengamat.disconnect();
    }, []);

    // Inisialisasi peta sekali (Leaflet dimuat dinamis, aman untuk SSR)
    useEffect(() => {
        let batal = false;
        let pengamatUkuran;

        (async () => {
            const L = (await import('leaflet')).default;
            if (batal || !elRef.current) return;
            leafletRef.current = L;

            const peta = L.map(elRef.current, {
                zoomControl: false,
                scrollWheelZoom: false,
                dragging: !layarSentuh,
                center: [SEKOLAH_LAT, SEKOLAH_LNG],
                zoom: 17,
            });
            peta.attributionControl.setPrefix(false);
            petaRef.current = peta;

            const ikonSekolah = L.divIcon({
                className: '',
                iconSize: [36, 36],
                iconAnchor: [18, 18],
                html: `<div class="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-blue-800 text-white shadow-lg">
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
                </div>`,
            });

            lapisRef.current.radius = L.circle([SEKOLAH_LAT, SEKOLAH_LNG], {
                radius: RADIUS_INFO,
                color: '#1e40af',
                weight: 1.5,
                dashArray: '6 6',
                fillColor: '#3b82f6',
                fillOpacity: 0.1,
                interactive: false,
            }).addTo(peta);

            lapisRef.current.sekolah = L.marker([SEKOLAH_LAT, SEKOLAH_LNG], {
                icon: ikonSekolah,
                keyboard: false,
            })
                .addTo(peta)
                .bindTooltip(NAMA_SEKOLAH, { direction: 'top', offset: [0, -16] });

            pengamatUkuran = new ResizeObserver(() => peta.invalidateSize());
            pengamatUkuran.observe(elRef.current);

            setSiap(true);
        })();

        return () => {
            batal = true;
            pengamatUkuran?.disconnect();
            if (petaRef.current) {
                petaRef.current.remove();
                petaRef.current = null;
            }
            lapisRef.current = {};
            sudahFitRef.current = false;
        };
    }, [layarSentuh]);

    // Ganti tile sesuai tema
    useEffect(() => {
        const L = leafletRef.current;
        const peta = petaRef.current;
        if (!siap || !L || !peta) return;

        lapisRef.current.tile?.remove();
        lapisRef.current.tile = L.tileLayer(gelap ? TILE_GELAP : TILE_TERANG, {
            maxZoom: 19,
            attribution: TILE_ATRIBUSI,
            // OSM tidak punya versi gelap, jadi warnanya dibalik lewat filter CSS
            className: gelap && !CARTO_KEY ? 'invert hue-rotate-180 brightness-95 contrast-90' : '',
        }).addTo(peta);
        lapisRef.current.tile.bringToBack();
    }, [siap, gelap]);

    const fitKeSemua = useCallback(() => {
        const L = leafletRef.current;
        const peta = petaRef.current;
        const lapis = lapisRef.current;
        if (!L || !peta) return;

        const batas = lapis.radius.getBounds();
        if (lapis.user) batas.extend(lapis.user.getLatLng());
        peta.fitBounds(batas, { padding: [36, 36], maxZoom: 18, animate: true });
    }, []);

    // Perbarui marker pengguna setiap titik GPS berubah
    useEffect(() => {
        const L = leafletRef.current;
        const peta = petaRef.current;
        const lapis = lapisRef.current;
        if (!siap || !L || !peta || !posisi) return;

        const titik = [posisi.lat, posisi.lng];

        lapis.radius.setStyle(
            dalamRadius
                ? { color: '#059669', fillColor: '#10b981' }
                : { color: '#1e40af', fillColor: '#3b82f6' },
        );

        if (!lapis.user) {
            const ikonUser = L.divIcon({
                className: '',
                iconSize: [24, 24],
                iconAnchor: [12, 12],
                html: `<div class="relative flex h-6 w-6 items-center justify-center">
                    <span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-sky-400/70 motion-reduce:animate-none"></span>
                    <span class="relative h-4 w-4 rounded-full border-[3px] border-white bg-sky-600 shadow-md"></span>
                </div>`,
            });
            lapis.akurasi = L.circle(titik, {
                radius: akurasi || 10,
                color: '#0284c7',
                weight: 1,
                fillColor: '#38bdf8',
                fillOpacity: 0.12,
                interactive: false,
            }).addTo(peta);
            lapis.garis = L.polyline([[SEKOLAH_LAT, SEKOLAH_LNG], titik], {
                color: '#1d4ed8',
                weight: 2,
                dashArray: '4 6',
                opacity: 0.7,
                interactive: false,
            }).addTo(peta);
            lapis.user = L.marker(titik, {
                icon: ikonUser,
                interactive: false,
                keyboard: false,
                zIndexOffset: 1000,
            }).addTo(peta);
        } else {
            lapis.user.setLatLng(titik);
            lapis.akurasi.setLatLng(titik).setRadius(akurasi || 10);
            lapis.garis.setLatLngs([[SEKOLAH_LAT, SEKOLAH_LNG], titik]);
        }

        if (!sudahFitRef.current) {
            sudahFitRef.current = true;
            fitKeSemua();
        }
    }, [siap, posisi, akurasi, dalamRadius, fitKeSemua]);

    // Kunci / buka geser peta
    useEffect(() => {
        const peta = petaRef.current;
        if (!siap || !peta) return;
        if (geserAktif) peta.dragging.enable();
        else peta.dragging.disable();
    }, [siap, geserAktif]);

    const tombolPeta =
        'flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white/95 text-slate-700 shadow-sm backdrop-blur transition hover:bg-white hover:text-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 active:scale-95 dark:border-slate-700 dark:bg-slate-900/90 dark:text-slate-200 dark:hover:text-blue-300';

    return (
        <div className="relative overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
            <div
                ref={elRef}
                role="application"
                aria-label="Peta lokasi presensi"
                className="isolate z-0 h-60 w-full bg-slate-100 dark:bg-slate-800 sm:h-72 lg:h-64"
            />

            {/* Chip status */}
            <div className="pointer-events-none absolute left-2.5 top-2.5 z-10 max-w-[75%]">
                {status === 'siap' && (
                    <div
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold shadow-md backdrop-blur ${
                            dalamRadius
                                ? 'bg-emerald-600/95 text-white'
                                : 'bg-amber-500/95 text-amber-950'
                        }`}
                    >
                        <FiMapPin className="h-3.5 w-3.5" aria-hidden="true" />
                        {dalamRadius ? 'Dalam area sekolah' : 'Di luar area sekolah'}, {jarak} m
                    </div>
                )}
                {status === 'mencari' && (
                    <div className="inline-flex items-center gap-2 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-md backdrop-blur dark:bg-slate-900/90 dark:text-slate-200">
                        <span
                            aria-hidden="true"
                            className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-blue-200 border-t-blue-700 motion-reduce:animate-none"
                        />
                        Mencari sinyal GPS...
                    </div>
                )}
                {status === 'error' && (
                    <div className="pointer-events-auto flex items-start gap-2 rounded-xl bg-rose-600/95 p-2.5 text-xs font-medium text-white shadow-md backdrop-blur">
                        <FiAlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                        <div className="space-y-1.5">
                            <p>{pesan}</p>
                            <button
                                type="button"
                                onClick={onCobaLagi}
                                className="rounded-md bg-white/20 px-2 py-1 font-bold hover:bg-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                            >
                                Coba lagi
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Kontrol peta */}
            <div className="absolute right-2.5 top-2.5 z-10 flex flex-col gap-1.5">
                <button
                    type="button"
                    aria-label="Perbesar peta"
                    onClick={() => petaRef.current?.zoomIn()}
                    className={tombolPeta}
                >
                    <FiPlus className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                    type="button"
                    aria-label="Perkecil peta"
                    onClick={() => petaRef.current?.zoomOut()}
                    className={tombolPeta}
                >
                    <FiMinus className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                    type="button"
                    aria-label="Tampilkan posisi saya dan sekolah"
                    onClick={fitKeSemua}
                    className={tombolPeta}
                >
                    <FiCrosshair className="h-4 w-4" aria-hidden="true" />
                </button>
                {layarSentuh && (
                    <button
                        type="button"
                        aria-label={geserAktif ? 'Kunci geser peta' : 'Aktifkan geser peta'}
                        aria-pressed={geserAktif}
                        onClick={() => setGeserAktif((nilai) => !nilai)}
                        className={`${tombolPeta} ${geserAktif ? 'border-blue-600 text-blue-800 dark:text-blue-300' : ''}`}
                    >
                        <FiMove className="h-4 w-4" aria-hidden="true" />
                    </button>
                )}
            </div>
        </div>
    );
}

/* ------------------------------------------------------------------ */
/* Indikator langkah                                                   */
/* ------------------------------------------------------------------ */
function IndikatorLangkah({ langkah }) {
    const aktif = langkah.findIndex((item) => !item.selesai);

    return (
        <ol className="grid grid-cols-3" aria-label="Langkah presensi">
            {langkah.map((item, index) => {
                const selesai = item.selesai;
                const sekarang = index === aktif;
                return (
                    <li
                        key={item.label}
                        className="relative flex min-w-0 flex-col items-center gap-2 text-center"
                        aria-current={sekarang ? 'step' : undefined}
                    >
                        {index > 0 && (
                            <span
                                aria-hidden="true"
                                className={`absolute -left-1/2 top-3.5 h-0.5 w-full transition-colors duration-300 ${
                                    langkah[index - 1].selesai ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-slate-800'
                                }`}
                            />
                        )}
                        <span
                            className={`relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors duration-300 ${
                                selesai
                                    ? 'bg-emerald-600 text-white'
                                    : sekarang
                                      ? 'bg-blue-800 text-white ring-4 ring-blue-800/15'
                                      : 'bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                            }`}
                        >
                            {selesai ? <FiCheck className="h-4 w-4" aria-hidden="true" /> : index + 1}
                        </span>
                        <span
                            className={`text-[11px] font-semibold leading-tight sm:text-xs ${
                                selesai || sekarang
                                    ? 'text-slate-900 dark:text-white'
                                    : 'text-slate-400 dark:text-slate-500'
                            }`}
                        >
                            {item.label}
                        </span>
                    </li>
                );
            })}
        </ol>
    );
}

/* ------------------------------------------------------------------ */
/* Halaman utama                                                       */
/* ------------------------------------------------------------------ */
export default function Absensi({ absenHariIni = {} }) {
    const webcamRef = useRef(null);
    const shouldReduceMotion = useReducedMotion();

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

    // GPS
    const [jarak, setJarak] = useState(null);
    const [posisi, setPosisi] = useState(null);
    const [akurasi, setAkurasi] = useState(null);
    const [statusGps, setStatusGps] = useState('mencari'); // mencari | siap | error
    const [pesanGps, setPesanGps] = useState('');
    const [percobaanGps, setPercobaanGps] = useState(0);
    const [tersalin, setTersalin] = useState(false);

    // Kamera
    const [fotoUri, setFotoUri] = useState(null);
    const [waktuFoto, setWaktuFoto] = useState('');
    const [kameraSiap, setKameraSiap] = useState(false);
    const [kameraError, setKameraError] = useState('');
    const [kameraKey, setKameraKey] = useState(0);
    const [hitung, setHitung] = useState(null);
    const [flash, setFlash] = useState(false);

    // Jam berjalan
    const [sekarang, setSekarang] = useState(() => new Date());
    useEffect(() => {
        const timer = setInterval(() => setSekarang(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    // Live tracking lokasi: radius bebas, jarak hanya dicatat sebagai rekam jejak
    useEffect(() => {
        if (!navigator.geolocation) {
            setStatusGps('error');
            setPesanGps('Browser tidak mendukung GPS.');
            return;
        }

        setStatusGps((lama) => (lama === 'siap' ? lama : 'mencari'));

        const watchId = navigator.geolocation.watchPosition(
            (position) => {
                const lat = position.coords.latitude;
                const lng = position.coords.longitude;
                const d = hitungJarak(lat, lng, SEKOLAH_LAT, SEKOLAH_LNG);

                setJarak(d);
                setPosisi({ lat, lng });
                setAkurasi(Math.round(position.coords.accuracy));
                setStatusGps('siap');
                setData((prev) => ({ ...prev, latitude: lat, longitude: lng, jarak: d }));
            },
            (error) => {
                setStatusGps('error');
                setPesanGps(pesanGpsError(error));
            },
            { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
        );

        return () => navigator.geolocation.clearWatch(watchId);
    }, [percobaanGps]);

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

    const jepret = () => {
        const imageSrc = webcamRef.current?.getScreenshot();
        if (!imageSrc) {
            setKameraError('Kamera belum siap. Tunggu sebentar lalu coba lagi.');
            return;
        }
        setFotoUri(imageSrc);
        setData('foto', imageSrc);
        setWaktuFoto(
            new Date().toLocaleTimeString('id-ID', { hour12: false, timeZone: 'Asia/Jakarta' }).replace(/\./g, ':'),
        );
        setFlash(true);
        setTimeout(() => setFlash(false), 180);
    };

    // Hitung mundur 3-2-1 sebelum mengambil foto
    useEffect(() => {
        if (hitung === null) return;
        if (hitung === 0) {
            jepret();
            setHitung(null);
            return;
        }
        const timer = setTimeout(() => setHitung((angka) => (angka === null ? null : angka - 1)), 1000);
        return () => clearTimeout(timer);
    }, [hitung]);

    const mulaiAmbilFoto = () => setHitung(3);
    const batalAmbilFoto = () => setHitung(null);

    const ulangFoto = () => {
        setFotoUri(null);
        setWaktuFoto('');
        setData('foto', '');
    };

    const cobaKameraLagi = () => {
        setKameraError('');
        setKameraSiap(false);
        setKameraKey((nilai) => nilai + 1);
    };

    const cobaGpsLagi = () => {
        setStatusGps('mencari');
        setPercobaanGps((nilai) => nilai + 1);
    };

    const salinKoordinat = async () => {
        if (!posisi) return;
        try {
            await navigator.clipboard.writeText(`${posisi.lat.toFixed(6)}, ${posisi.lng.toFixed(6)}`);
            setTersalin(true);
            setTimeout(() => setTersalin(false), 1600);
        } catch {
            /* clipboard tidak tersedia, abaikan */
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/absensi');
    };

    const koordinatSiap = Boolean(data.latitude && data.longitude);
    const bisaKirim = koordinatSiap && Boolean(fotoUri) && !processing;
    const kualitas = infoAkurasi(akurasi);
    const dalamRadius = jarak !== null && jarak <= RADIUS_INFO;

    const jamSekarang = sekarang
        .toLocaleTimeString('id-ID', { hour12: false, timeZone: 'Asia/Jakarta' })
        .replace(/\./g, ':');
    const tanggalSekarang = sekarang.toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'Asia/Jakarta',
    });
    const jamWib = Number(
        new Intl.DateTimeFormat('id-ID', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Asia/Jakarta' }).format(sekarang),
    );
    const sapaan =
        jamWib < 11 ? 'Selamat pagi' : jamWib < 15 ? 'Selamat siang' : jamWib < 18 ? 'Selamat sore' : 'Selamat malam';

    const durasi = formatDurasi(absenHariIni?.jam_masuk, absenHariIni?.jam_keluar);
    const pesanError = errors.foto || errors.latitude || errors.longitude || errors.tipe_absen;

    const langkah = [
        { label: 'Lokasi', selesai: koordinatSiap },
        { label: 'Swafoto', selesai: Boolean(fotoUri) },
        { label: 'Kirim', selesai: false },
    ];

    const tipeOpsi = [
        {
            nilai: 'masuk',
            label: 'Masuk',
            ikon: FiLogIn,
            nonaktif: sudahMasuk,
            keterangan: sudahMasuk ? `Tercatat ${absenHariIni?.jam_masuk ?? '--:--'}` : 'Mulai hari kerja',
        },
        {
            nilai: 'pulang',
            label: 'Pulang',
            ikon: FiLogOut,
            nonaktif: !sudahMasuk || sudahPulang,
            keterangan: sudahPulang
                ? `Tercatat ${absenHariIni?.jam_keluar ?? '--:--'}`
                : !sudahMasuk
                  ? 'Presensi masuk dulu'
                  : 'Akhiri hari kerja',
        },
    ];

    return (
        <GuruLayout title="Presensi Harian">
            <Head title="Presensi Geoselfie - Portal SIPRES Guru" />

            <div className="mx-auto max-w-6xl space-y-5 pb-24 sm:pb-6">
                {/* Header: jam berjalan + status hari ini */}
                <section
                    aria-label="Status presensi hari ini"
                    className="rounded-2xl bg-blue-900 p-4 text-white shadow-sm sm:p-5"
                >
                    <div className="flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <p className="text-sm font-medium text-blue-200">{sapaan}</p>
                            <p
                                className="mt-0.5 text-4xl font-black tabular-nums tracking-tight sm:text-5xl"
                                aria-live="off"
                            >
                                {jamSekarang}
                                <span className="ml-1.5 text-sm font-semibold text-blue-300">WIB</span>
                            </p>
                            <p className="mt-1 text-sm text-blue-100">{tanggalSekarang}</p>
                        </div>

                        <div className="grid w-full grid-cols-2 gap-2 sm:w-auto sm:min-w-64">
                            <div className="rounded-xl bg-white/10 px-3 py-2">
                                <p className="flex items-center gap-1.5 text-xs font-medium text-blue-200">
                                    <FiLogIn className="h-3.5 w-3.5" aria-hidden="true" /> Masuk
                                </p>
                                <p className="text-lg font-bold tabular-nums">{absenHariIni?.jam_masuk ?? '--:--'}</p>
                            </div>
                            <div className="rounded-xl bg-white/10 px-3 py-2">
                                <p className="flex items-center gap-1.5 text-xs font-medium text-blue-200">
                                    <FiLogOut className="h-3.5 w-3.5" aria-hidden="true" /> Pulang
                                </p>
                                <p className="text-lg font-bold tabular-nums">{absenHariIni?.jam_keluar ?? '--:--'}</p>
                            </div>
                        </div>
                    </div>
                </section>

                {presensiLengkap ? (
                    <Card className="rounded-2xl border-emerald-200 bg-white shadow-sm dark:border-emerald-900 dark:bg-slate-900">
                        <CardContent className="space-y-4 p-5 text-center">
                            <motion.div
                                initial={shouldReduceMotion ? false : { scale: 0.6, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                                className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                            >
                                <FiCheckCircle className="h-8 w-8" aria-hidden="true" />
                            </motion.div>
                            <div>
                                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                                    Presensi hari ini lengkap
                                </h2>
                                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                    Kehadiran masuk dan pulang Anda sudah tercatat.
                                    {durasi && ` Durasi kerja hari ini ${durasi}.`}
                                </p>
                            </div>
                            <Button
                                asChild
                                className="h-11 w-full rounded-xl bg-blue-800 text-sm font-bold text-white hover:bg-blue-900 sm:w-auto sm:px-8"
                            >
                                <Link href="/kalender">Lihat riwayat presensi</Link>
                            </Button>
                        </CardContent>
                    </Card>
                ) : (
                    <>
                        {/* Langkah + jenis presensi */}
                        <Card className="rounded-2xl border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                            <CardContent className="space-y-4 p-4 sm:p-5">
                                <div>
                                    <h2 className="text-sm font-bold text-slate-900 dark:text-white">Pilih jenis presensi</h2>
                                    <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                                        Pilih waktu kehadiran yang ingin Anda catat hari ini.
                                    </p>
                                </div>
                                <IndikatorLangkah langkah={langkah} />

                                <div
                                    role="radiogroup"
                                    aria-label="Jenis presensi"
                                    className="grid grid-cols-2 gap-1.5 rounded-2xl bg-slate-100 p-1.5 dark:bg-slate-800"
                                >
                                    {tipeOpsi.map((opsi) => {
                                        const Ikon = opsi.ikon;
                                        const dipilih = data.tipe_absen === opsi.nilai;
                                        return (
                                            <button
                                                key={opsi.nilai}
                                                type="button"
                                                role="radio"
                                                aria-checked={dipilih}
                                                disabled={opsi.nonaktif}
                                                onClick={() => pilihTipe(opsi.nilai)}
                                                className={`relative rounded-xl px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 disabled:cursor-not-allowed ${
                                                    dipilih
                                                        ? 'text-white'
                                                        : opsi.nonaktif
                                                          ? 'text-slate-400 dark:text-slate-600'
                                                          : 'text-slate-700 hover:bg-white/70 dark:text-slate-200 dark:hover:bg-slate-700/60'
                                                }`}
                                            >
                                                {dipilih && (
                                                    <motion.span
                                                        layoutId="pill-tipe-presensi"
                                                        transition={
                                                            shouldReduceMotion
                                                                ? { duration: 0 }
                                                                : { type: 'spring', stiffness: 420, damping: 34 }
                                                        }
                                                        className="absolute inset-0 rounded-xl bg-blue-800 shadow-md"
                                                    />
                                                )}
                                                <span className="relative z-10 flex items-center gap-2 text-sm font-bold">
                                                    <Ikon className="h-4 w-4" aria-hidden="true" />
                                                    {opsi.label}
                                                </span>
                                                <span
                                                    className={`relative z-10 mt-0.5 block text-xs ${
                                                        dipilih ? 'text-blue-100' : ''
                                                    }`}
                                                >
                                                    {opsi.keterangan}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </CardContent>
                        </Card>

                        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                            {/* KOLOM KIRI: KAMERA */}
                            <div className="lg:col-span-7">
                                <Card className="h-full rounded-2xl border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                                    <CardContent className="p-3.5 sm:p-4">
                                        <div className="mb-3 flex items-center justify-between gap-2">
                                            <div className="flex items-center gap-2">
                                                <FiCamera className="h-4 w-4 text-blue-800 dark:text-blue-300" aria-hidden="true" />
                                                <h3 className="text-sm font-bold text-slate-800 dark:text-white">
                                                    Swafoto kehadiran
                                                </h3>
                                            </div>
                                            {fotoUri && (
                                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                                                    <FiCheck className="h-3 w-3" aria-hidden="true" />
                                                    Diambil {waktuFoto}
                                                </span>
                                            )}
                                        </div>

                                        <div className="relative mx-auto aspect-[4/3] max-h-[65vh] w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 dark:border-slate-800">
                                            {fotoUri ? (
                                                <img
                                                    src={fotoUri}
                                                    alt="Swafoto presensi"
                                                    className="h-full w-full object-cover"
                                                />
                                            ) : kameraError ? (
                                                <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center text-slate-200">
                                                    <FiAlertTriangle className="h-8 w-8 text-amber-400" aria-hidden="true" />
                                                    <p className="max-w-xs text-sm">{kameraError}</p>
                                                    <Button
                                                        type="button"
                                                        onClick={cobaKameraLagi}
                                                        className="h-9 rounded-xl bg-white text-xs font-bold text-slate-900 hover:bg-slate-100"
                                                    >
                                                        <FiRefreshCw className="h-4 w-4" aria-hidden="true" /> Coba lagi
                                                    </Button>
                                                </div>
                                            ) : (
                                                <>
                                                    <Webcam
                                                        key={kameraKey}
                                                        audio={false}
                                                        ref={webcamRef}
                                                        mirrored
                                                        screenshotFormat="image/jpeg"
                                                        screenshotQuality={0.85}
                                                        videoConstraints={{ facingMode: 'user' }}
                                                        onUserMedia={() => setKameraSiap(true)}
                                                        onUserMediaError={() =>
                                                            setKameraError(
                                                                'Kamera tidak bisa diakses. Izinkan akses kamera untuk situs ini di pengaturan browser.',
                                                            )
                                                        }
                                                        className="h-full w-full object-cover"
                                                    />

                                                    {!kameraSiap && (
                                                        <div className="absolute inset-0 flex items-center justify-center bg-slate-900 text-slate-300">
                                                            <div className="flex items-center gap-2 text-sm">
                                                                <span
                                                                    aria-hidden="true"
                                                                    className="h-4 w-4 animate-spin rounded-full border-2 border-slate-600 border-t-white motion-reduce:animate-none"
                                                                />
                                                                Membuka kamera...
                                                            </div>
                                                        </div>
                                                    )}

                                                    {kameraSiap && (
                                                        <>
                                                            {/* Bingkai wajah */}
                                                            <svg
                                                                aria-hidden="true"
                                                                viewBox="0 0 100 75"
                                                                preserveAspectRatio="xMidYMid slice"
                                                                className="pointer-events-none absolute inset-0 h-full w-full"
                                                            >
                                                                <ellipse
                                                                    cx="50"
                                                                    cy="36"
                                                                    rx="19"
                                                                    ry="25"
                                                                    fill="none"
                                                                    stroke="white"
                                                                    strokeOpacity="0.75"
                                                                    strokeWidth="0.7"
                                                                    strokeDasharray="2.5 2"
                                                                />
                                                            </svg>
                                                            <p className="pointer-events-none absolute inset-x-0 bottom-3 text-center text-xs font-medium text-white drop-shadow">
                                                                Posisikan wajah di dalam bingkai
                                                            </p>
                                                        </>
                                                    )}

                                                    {/* Hitung mundur */}
                                                    <AnimatePresence>
                                                        {hitung !== null && hitung > 0 && (
                                                            <motion.div
                                                                key={hitung}
                                                                initial={shouldReduceMotion ? false : { opacity: 0, scale: 1.6 }}
                                                                animate={{ opacity: 1, scale: 1 }}
                                                                exit={{ opacity: 0 }}
                                                                transition={{ duration: shouldReduceMotion ? 0 : 0.35 }}
                                                                className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/25"
                                                                aria-live="assertive"
                                                            >
                                                                <span className="text-8xl font-black text-white drop-shadow-lg">
                                                                    {hitung}
                                                                </span>
                                                            </motion.div>
                                                        )}
                                                    </AnimatePresence>
                                                </>
                                            )}

                                            {/* Kilatan kamera */}
                                            <AnimatePresence>
                                                {flash && !shouldReduceMotion && (
                                                    <motion.div
                                                        initial={{ opacity: 0.9 }}
                                                        animate={{ opacity: 0 }}
                                                        exit={{ opacity: 0 }}
                                                        transition={{ duration: 0.25 }}
                                                        className="pointer-events-none absolute inset-0 bg-white"
                                                    />
                                                )}
                                            </AnimatePresence>
                                        </div>

                                        <div className="mt-3">
                                            {fotoUri ? (
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    onClick={ulangFoto}
                                                    className="h-11 w-full rounded-xl text-sm font-bold"
                                                >
                                                    <FiRefreshCw className="h-4 w-4" aria-hidden="true" /> Ambil ulang swafoto
                                                </Button>
                                            ) : hitung !== null ? (
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    onClick={batalAmbilFoto}
                                                    className="h-11 w-full rounded-xl text-sm font-bold"
                                                >
                                                    <FiX className="h-4 w-4" aria-hidden="true" /> Batalkan
                                                </Button>
                                            ) : (
                                                <Button
                                                    type="button"
                                                    onClick={mulaiAmbilFoto}
                                                    disabled={!kameraSiap || Boolean(kameraError)}
                                                    className="h-11 w-full rounded-xl bg-blue-800 text-sm font-bold text-white hover:bg-blue-900 disabled:bg-slate-200 disabled:text-slate-400 dark:disabled:bg-slate-800 dark:disabled:text-slate-500"
                                                >
                                                    <FiCamera className="h-4 w-4" aria-hidden="true" /> Ambil swafoto
                                                </Button>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>

                            {/* KOLOM KANAN: PETA & KIRIM */}
                            <div className="space-y-4 lg:col-span-5">
                                <Card className="rounded-2xl border-slate-200 bg-white shadow-none dark:border-slate-800 dark:bg-slate-900">
                                    <CardContent className="p-3.5 sm:p-4">
                                        <div className="mb-3 flex items-center gap-2">
                                            <FiMapPin className="h-4 w-4 text-blue-800 dark:text-blue-300" aria-hidden="true" />
                                            <h3 className="text-sm font-bold text-slate-800 dark:text-white">
                                                Lokasi Anda terhadap sekolah
                                            </h3>
                                        </div>

                                        <PetaLokasi
                                            posisi={posisi}
                                            akurasi={akurasi}
                                            jarak={jarak}
                                            status={statusGps}
                                            pesan={pesanGps}
                                            onCobaLagi={cobaGpsLagi}
                                        />

                                        <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
                                            <div className="rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-800">
                                                <dt className="text-xs text-slate-500 dark:text-slate-400">Jarak ke sekolah</dt>
                                                <dd
                                                    className={`font-bold tabular-nums ${
                                                        jarak === null
                                                            ? 'text-slate-400'
                                                            : dalamRadius
                                                              ? 'text-emerald-600 dark:text-emerald-400'
                                                              : 'text-amber-600 dark:text-amber-400'
                                                    }`}
                                                >
                                                    {jarak === null ? '-' : `${jarak} m`}
                                                </dd>
                                            </div>
                                            <div className="rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-800">
                                                <dt className="text-xs text-slate-500 dark:text-slate-400">Akurasi GPS</dt>
                                                <dd className={`font-bold ${kualitas.warna}`}>
                                                    {kualitas.teks}
                                                    {akurasi !== null && (
                                                        <span className="ml-1 text-xs font-medium tabular-nums text-slate-500 dark:text-slate-400">
                                                            ± {akurasi} m
                                                        </span>
                                                    )}
                                                </dd>
                                            </div>
                                        </dl>

                                        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                                            <button
                                                type="button"
                                                onClick={salinKoordinat}
                                                disabled={!posisi}
                                                className="inline-flex items-center gap-1.5 rounded-lg px-1.5 py-1 font-mono text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 disabled:cursor-default disabled:hover:bg-transparent dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                                                aria-label="Salin koordinat"
                                            >
                                                {posisi ? `${posisi.lat.toFixed(6)}, ${posisi.lng.toFixed(6)}` : '--, --'}
                                                {posisi &&
                                                    (tersalin ? (
                                                        <FiCheck className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                                                    ) : (
                                                        <FiCopy className="h-3.5 w-3.5" aria-hidden="true" />
                                                    ))}
                                            </button>
                                            {posisi && (
                                                <a
                                                    href={`https://www.google.com/maps?q=${posisi.lat},${posisi.lng}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-1 rounded font-semibold text-blue-700 hover:text-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:text-blue-300"
                                                >
                                                    Buka di aplikasi peta
                                                    <FiExternalLink className="h-3 w-3" aria-hidden="true" />
                                                </a>
                                            )}
                                        </div>

                                        {statusGps === 'siap' && !dalamRadius && (
                                            <p className="mt-2.5 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                                                Anda di luar area sekolah. Presensi tetap bisa dikirim, jaraknya dicatat.
                                            </p>
                                        )}
                                    </CardContent>
                                </Card>

                                {/* FORM KIRIM (menempel di bawah pada layar kecil) */}
                                <form
                                    onSubmit={handleSubmit}
                                    className="sticky bottom-3 z-20 rounded-2xl border border-slate-200 bg-white/95 p-3.5 shadow-lg backdrop-blur dark:border-slate-800 dark:bg-slate-900/95 lg:static lg:shadow-none"
                                >
                                    <ul className="mb-3 space-y-1.5 text-sm" aria-label="Kesiapan presensi">
                                        <li className="flex items-center gap-2">
                                            <span
                                                className={`flex h-5 w-5 items-center justify-center rounded-full ${
                                                    koordinatSiap
                                                        ? 'bg-emerald-600 text-white'
                                                        : 'border border-slate-300 text-transparent dark:border-slate-600'
                                                }`}
                                            >
                                                <FiCheck className="h-3 w-3" aria-hidden="true" />
                                            </span>
                                            <span className={koordinatSiap ? 'text-slate-800 dark:text-slate-100' : 'text-slate-500 dark:text-slate-400'}>
                                                {koordinatSiap ? 'Titik GPS terkunci' : 'Menunggu titik GPS'}
                                            </span>
                                        </li>
                                        <li className="flex items-center gap-2">
                                            <span
                                                className={`flex h-5 w-5 items-center justify-center rounded-full ${
                                                    fotoUri
                                                        ? 'bg-emerald-600 text-white'
                                                        : 'border border-slate-300 text-transparent dark:border-slate-600'
                                                }`}
                                            >
                                                <FiCheck className="h-3 w-3" aria-hidden="true" />
                                            </span>
                                            <span className={fotoUri ? 'text-slate-800 dark:text-slate-100' : 'text-slate-500 dark:text-slate-400'}>
                                                {fotoUri ? 'Swafoto sudah diambil' : 'Swafoto belum diambil'}
                                            </span>
                                        </li>
                                    </ul>

                                    <Button
                                        type="submit"
                                        disabled={!bisaKirim}
                                        aria-busy={processing}
                                        className="h-12 w-full rounded-xl bg-blue-800 text-sm font-bold text-white hover:bg-blue-900 disabled:bg-slate-200 disabled:text-slate-400 dark:disabled:bg-slate-800 dark:disabled:text-slate-500"
                                    >
                                        {processing ? (
                                            <>
                                                <span
                                                    aria-hidden="true"
                                                    className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white motion-reduce:animate-none"
                                                />
                                                Menyimpan presensi...
                                            </>
                                        ) : (
                                            <>
                                                <FiCheckCircle className="h-4 w-4" aria-hidden="true" />
                                                Kirim presensi {data.tipe_absen}
                                            </>
                                        )}
                                    </Button>

                                    {pesanError && (
                                        <Alert variant="destructive" className="mt-2.5 rounded-xl">
                                            <AlertDescription className="text-xs font-medium">{pesanError}</AlertDescription>
                                        </Alert>
                                    )}
                                </form>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </GuruLayout>
    );
}