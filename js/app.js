// ==========================================
// 1. SISTEM REGISTER & CORE ENGINE PASIEN
// ==========================================

let currentLayananGlobal = "";

function nextStep(step) {
    if (step === 2) {
        // Validasi input Step 1 wajib diisi sebelum lanjut
        const nama = document.getElementById('nama').value.trim();
        const nik = document.getElementById('nik').value.trim();
        const jk = document.getElementById('jk').value;
        const alamat = document.getElementById('alamat').value.trim();
        const nohp = document.getElementById('nohp').value.trim();

        if (!nama || !nik || !jk || !alamat || !nohp) {
            alert("Harap lengkapi seluruh field data identitas pasien!");
            return;
        }
    }
    
    // Switch Step UI Visual
    document.querySelectorAll('.form-step').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.step').forEach(el => el.classList.remove('active'));
    
    if (step === 2) {
        document.getElementById('step2').classList.add('active');
        document.getElementById('ind-step2').classList.add('active');
    }
}

function prevStep(step) {
    document.querySelectorAll('.form-step').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.step').forEach(el => el.classList.remove('active'));
    
    if (step === 1) {
        document.getElementById('step1').classList.add('active');
        document.getElementById('ind-step1').classList.add('active');
    } else if (step === 2) {
        document.getElementById('step2').classList.add('active');
        document.getElementById('ind-step2').classList.add('active');
    }
}

function setLayanan(jenisLayanan) {
    currentLayananGlobal = jenisLayanan;
    document.querySelectorAll('.form-step').forEach(el => el.classList.remove('active'));
    document.getElementById('ind-step3').classList.add('active');

    if (jenisLayanan === 'Konsultasi Dokter') {
        document.getElementById('step3A').classList.add('active');
    } else {
        document.getElementById('step3B').classList.add('active');
    }
}

function toggleAccordion(element) {
    const content = element.nextElementSibling;
    const icon = element.querySelector('i');
    if (content.style.display === "block") {
        content.style.display = "none";
        icon.className = "fas fa-chevron-down";
    } else {
        content.style.display = "block";
        icon.className = "fas fa-chevron-up";
    }
}

// Handler Submit Form Pendaftaran
const formPendaftaran = document.getElementById('formPendaftaran');
if (formPendaftaran) {
    formPendaftaran.addEventListener('submit', function(e) {
        e.preventDefault();

        // Ambil Data Existing dari Database LocalStorage
        let dataPasien = JSON.parse(localStorage.getItem('chilya_pasien')) || [];

        // Kalkulasi No Registrasi & Antrean
        const nextIndex = dataPasien.length + 1;
        const noRegistrasi = `CCL-${String(nextIndex).padStart(3, '0')}`;
        const noAntrian = nextIndex;
        
        // Dapatkan string tanggal saat ini (format: YYYY-MM-DD)
        const hariIni = new Date();
        const tanggalDaftar = hariIni.toISOString().split('T')[0];

        // Pengumpulan data dinamis berdasarkan tipe layanan
        let dokter = "-";
        let jadwal = "-";
        let pemeriksaanTerpilih = [];

        if (currentLayananGlobal === 'Konsultasi Dokter') {
            dokter = document.getElementById('dokter').value;
            jadwal = document.getElementById('jadwal').value;
        } else {
            const checkboxes = document.querySelectorAll('input[name="pemeriksaan"]:checked');
            checkboxes.forEach((cb) => {
                pemeriksaanTerpilih.push(cb.value);
            });
            if (pemeriksaanTerpilih.length === 0) {
                alert("Pilih minimal satu jenis item pemeriksaan laboratorium!");
                return;
            }
        }

        // Struktur Objek Database Rekam Medis
        const pasienBaru = {
            noRegistrasi: noRegistrasi,
            noAntrian: noAntrian,
            nama: document.getElementById('nama').value.trim(),
            nik: document.getElementById('nik').value.trim(),
            jk: document.getElementById('jk').value,
            alamat: document.getElementById('alamat').value.trim(),
            nohp: document.getElementById('nohp').value.trim(),
            layanan: currentLayananGlobal,
            dokter: dokter,
            jadwal: jadwal,
            pemeriksaan: pemeriksaanTerpilih.join(', '),
            tanggal: tanggalDaftar
        };

        // Simpan ke Database Lokal & Sesi Sementara untuk Tiket
        dataPasien.push(pasienBaru);
        localStorage.setItem('chilya_pasien', JSON.stringify(dataPasien));
        localStorage.setItem('chilya_tiket_terakhir', JSON.stringify(pasienBaru));

        // Alihkan otomatis langsung ke Halaman Cetak Tiket
        window.location.href = 'tiket.html';
    });
}

// ==========================================
// 2. LOGIKA TAMPILAN TIKET PASIEN
// ==========================================
function muatDataTiket() {
    const dataTiket = JSON.parse(localStorage.getItem('chilya_tiket_terakhir'));
    if (!dataTiket) {
        alert("Data rekam tiket tidak ditemukan.");
        window.location.href = 'index.html';
        return;
    }

    document.getElementById('lblNoReg').innerText = dataTiket.noRegistrasi;
    document.getElementById('lblNoAntrian').innerText = dataTiket.noAntrian;
    document.getElementById('lblNama').innerText = `: ${dataTiket.nama}`;
    document.getElementById('lblNik').innerText = `: ${dataTiket.nik}`;
    document.getElementById('lblNoHp').innerText = `: ${dataTiket.nohp}`;
    document.getElementById('lblLayanan').innerText = `: ${dataTiket.layanan}`;
    document.getElementById('lblTanggal').innerText = `: ${dataTiket.tanggal}`;

    if (dataTiket.layanan === 'Konsultasi Dokter') {
        document.getElementById('rowDokter').style.display = 'table-row';
        document.getElementById('lblDokterJadwal').innerText = `: ${dataTiket.dokter} (${dataTiket.jadwal})`;
    } else {
        document.getElementById('rowPemeriksaan').style.display = 'table-row';
        document.getElementById('lblPemeriksaan').innerText = `: ${dataTiket.pemeriksaan}`;
    }
}

// ==========================================
// 3. LOGIKA SECURITY PORTAL LOGIN ADMIN
// ==========================================
function prosesLogin(event) {
    event.preventDefault();
    const user = document.getElementById('username').value.trim();
    const pass = document.getElementById('password').value;
    const errorBox = document.getElementById('loginError');

    if (user === 'chilyalab' && pass === '060120') {
        localStorage.setItem('admin_session', 'true');
        window.location.href = 'dashboard.html';
    } else {
        errorBox.style.display = 'block';
    }
}

function cekProteksiAdmin() {
    const session = localStorage.getItem('admin_session');
    if (session !== 'true') {
        alert("Akses ditolak! Anda tidak memiliki hak akses masuk halaman admin.");
        window.location.href = 'admin-login.html';
    }
}

function prosesLogout() {
    localStorage.removeItem('admin_session');
    window.location.href = 'index.html';
}

// ==========================================
// 4. MANAGEMENT DASHBOARD ADMIN ENGINE
// ==========================================
let globalChartInstance = null; // Menyimpan instance chart agar bisa di-destroy saat reload

function switchTab(tabId, menuElement) {
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.sidebar-menu li').forEach(li => li.classList.remove('active'));
    
    document.getElementById(tabId).classList.add('active');
    if(menuElement) menuElement.classList.add('active');

    if(tabId === 'tab-data-pasien') muatTabelPasien();
    if(tabId === 'tab-dashboard') initDashboard();
}

function initDashboard() {
    const dataPasien = JSON.parse(localStorage.getItem('chilya_pasien')) || [];
    const hariIni = new Date().toISOString().split('T')[0];
    const bulanIni = new Date().toISOString().substring(0, 7); // Format YYYY-MM

    // Hitung Metrik Statistik
    const pasienHariIni = dataPasien.filter(p => p.tanggal === hariIni).length;
    const pasienBulanIni = dataPasien.filter(p => p.tanggal.startsWith(bulanIni)).length;
    const totalKonsul = dataPasien.filter(p => p.layanan === 'Konsultasi Dokter').length;
    const totalPeriksa = dataPasien.filter(p => p.layanan === 'Pemeriksaan Langsung').length;

    // Render ke UI
    document.getElementById('m-hari-ini').innerText = pasienHariIni;
    document.getElementById('m-bulan-ini').innerText = pasienBulanIni;
    document.getElementById('m-konsul').innerText = totalKonsul;
    document.getElementById('m-pemeriksaan').innerText = totalPeriksa;

    // Render Data Grafik Ringkas menggunakan ChartJS
    const ctx = document.getElementById('dashboardChart');
    if (ctx) {
        if (globalChartInstance) {
            globalChartInstance.destroy();
        }
        globalChartInstance = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Hari Ini', 'Bulan Ini', 'Jalur Konsultasi', 'Pemeriksaan Langsung'],
                datasets: [{
                    label: 'Jumlah Pasien',
                    data: [pasienHariIni, pasienBulanIni, totalKonsul, totalPeriksa],
                    backgroundColor: ['#06b6d4', '#3b82f6', '#f97316', '#10b981'],
                    borderRadius: 5
                }]
            },
            options: { responsive: true, scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } } }
        });
    }
}

// Tab Data Pasien Generator Table
function muatTabelPasien() {
    const dataPasien = JSON.parse(localStorage.getItem('chilya_pasien')) || [];
    const kataKunci = document.getElementById('txtCari').value.toLowerCase();
    const tbody = document.getElementById('bodyTabelPasien');
    tbody.innerHTML = "";

    const dataFilter = dataPasien.filter(p => 
        p.nama.toLowerCase().includes(kataKunci) || p.nik.includes(kataKunci)
    );

    dataFilter.forEach(p => {
        const row = `<tr>
            <td><strong>${p.noRegistrasi}</strong></td>
            <td>${p.nama}</td>
            <td>${p.nik}</td>
            <td>${p.nohp}</td>
            <td><span class="badge">${p.layanan}</span></td>
            <td>${p.tanggal}</td>
            <td>
                <button class="btn btn-primary" style="padding:5px 10px; font-size:0.8rem;" onclick="bukaDetailPasien('${p.noRegistrasi}')"><i class="fas fa-eye"></i> Detail</button>
                <button class="btn btn-danger" style="padding:5px 10px; font-size:0.8rem;" onclick="hapusPasien('${p.noRegistrasi}')"><i class="fas fa-trash"></i></button>
            </td>
        </tr>`;
        tbody.innerHTML += row;
    });
}

// Modal Detail Window Pasien
function bukaDetailPasien(noReg) {
    const dataPasien = JSON.parse(localStorage.getItem('chilya_pasien')) || [];
    const p = dataPasien.find(item => item.noRegistrasi === noReg);
    if(!p) return;

    const divIsi = document.getElementById('isiDetailPasien');
    divIsi.innerHTML = `
        <table class="table-ticket" style="width:100%">
            <tr><th>No Registrasi</th><td>: ${p.noRegistrasi} (Antrian: ${p.noAntrian})</td></tr>
            <tr><th>Nama Pasien</th><td>: ${p.nama} (${p.jk})</td></tr>
            <tr><th>NIK</th><td>: ${p.nik}</td></tr>
            <tr><th>No Handphone</th><td>: ${p.nohp}</td></tr>
            <tr><th>Alamat Rumah</th><td>: ${p.alamat}</td></tr>
            <tr><th>Jenis Layanan</th><td>: ${p.layanan}</td></tr>
            <tr><th>Dokter Ahli</th><td>: ${p.dokter}</td></tr>
            <tr><th>Jadwal Konsul</th><td>: ${p.jadwal}</td></tr>
            <tr><th>Daftar Pemeriksaan</th><td>: ${p.pemeriksaan || '-'}</td></tr>
            <tr><th>Tanggal Daftar</th><td>: ${p.tanggal}</td></tr>
        </table>
    `;
    document.getElementById('modalDetail').style.display = 'flex';
}

function closeModal() {
    document.getElementById('modalDetail').style.display = 'none';
}

function hapusPasien(noReg) {
    if(confirm(`Apakah Anda yakin ingin menghapus data pasien registrasi ${noReg}?`)) {
        let dataPasien = JSON.parse(localStorage.getItem('chilya_pasien')) || [];
        dataPasien = dataPasien.filter(p => p.noRegistrasi !== noReg);
        localStorage.setItem('chilya_pasien', JSON.stringify(dataPasien));
        muatTabelPasien();
    }
}

// Rekap Harian System
function prosesRekapHarian() {
    const dataPasien = JSON.parse(localStorage.getItem('chilya_pasien')) || [];
    const tglTerpilih = document.getElementById('filterTanggal').value;
    const tbody = document.getElementById('bodyRekapHarian');
    tbody.innerHTML = "";

    if(!tglTerpilih) return;

    const dataFilter = dataPasien.filter(p => p.tanggal === tglTerpilih);
    document.getElementById('lblTotalHarian').innerText = dataFilter.length;

    dataFilter.forEach(p => {
        let infoTambahan = p.layanan === 'Konsultasi Dokter' ? `Dokter: ${p.dokter}` : `Uji: ${p.pemeriksaan}`;
        const row = `<tr>
            <td>${p.noRegistrasi}</td>
            <td>${p.nama}</td>
            <td>${p.layanan}</td>
            <td><small>${infoTambahan}</small></td>
        </tr>`;
        tbody.innerHTML += row;
    });
}

// Rekap Bulanan System
function prosesRekapBulanan() {
    const dataPasien = JSON.parse(localStorage.getItem('chilya_pasien')) || [];
    const bulanTerpilih = document.getElementById('filterBulan').value; // Format: YYYY-MM
    
    if(!bulanTerpilih) return;

    const dataFilter = dataPasien.filter(p => p.tanggal.startsWith(bulanTerpilih));
    const totalKonsul = dataFilter.filter(p => p.layanan === 'Konsultasi Dokter').length;
    const totalPeriksa = dataFilter.filter(p => p.layanan === 'Pemeriksaan Langsung').length;

    document.getElementById('lblBulanTotal').innerText = dataFilter.length;
    document.getElementById('lblBulanKonsul').innerText = totalKonsul;
    document.getElementById('lblBulanPeriksa').innerText = totalPeriksa;
}

// ==========================================
// 5. ENGINE GENERATOR DATA EKSPOR KE CSV EXCEL
// ==========================================
function downloadCSV(tipe) {
    const dataPasien = JSON.parse(localStorage.getItem('chilya_pasien')) || [];
    let dataFilter = [];
    let namaFile = "Seluruh_Data_Pasien_ChilyaLab.csv";

    if (tipe === 'all') {
        dataFilter = dataPasien;
    } else if (tipe === 'hari') {
        const tgl = document.getElementById('filterTanggal').value;
        if(!tgl) { alert("Pilih tanggal rekap harian terlebih dahulu!"); return; }
        dataFilter = dataPasien.filter(p => p.tanggal === tgl);
        namaFile = `Rekap_Harian_ChilyaLab_${tgl}.csv`;
    } else if (tipe === 'bulan') {
        const bln = document.getElementById('filterBulan').value;
        if(!bln) { alert("Pilih bulan rekap bulanan terlebih dahulu!"); return; }
        dataFilter = dataPasien.filter(p => p.tanggal.startsWith(bln));
        namaFile = `Rekap_Bulanan_ChilyaLab_${bln}.csv`;
    }

    if(dataFilter.length === 0) {
        alert("Tidak ada rekaman data pasien yang tersedia untuk diekspor ke CSV!");
        return;
    }

    // Header Kolom Sesuai Spesifikasi Excel Kompatibel
    let isiCSV = "No Registrasi,Nama,NIK,No HP,Layanan,Tanggal\n";

    dataFilter.forEach(p => {
        // Membersihkan tanda koma di nama jika ada, untuk menghindari pergeseran kolom CSV
        const namaAman = p.nama.replace(/,/g, ' '); 
        isiCSV += `${p.noRegistrasi},${namaAman},'${p.nik},${p.nohp},${p.layanan},${p.tanggal}\n`;
    });

    // Proses download file via Blob Browser
    const blob = new Blob([isiCSV], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", namaFile);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}