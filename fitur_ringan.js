/* Data diambil hanya saat menu yang memerlukannya dibuka. Dimuat paling akhir. */
const RG_TABEL = { sales: 'sales', counter: 'counter', expenses: 'expenses', cash: 'cash_positions', attendance: 'attendance',
  advances: 'advances', masterSalary: 'master_salary', installments: 'installments', wasteSales: 'waste_sales' };
const RG_HALAMAN = {
  dashboard: ['sales', 'counter', 'expenses', 'attendance', 'masterSalary'],
  sales: ['sales', 'counter', 'masterSalary'],
  expense: ['expenses', 'cash', 'masterSalary'],
  expense_tracker: ['expenses', 'masterSalary'],
  laporan_harian: ['sales', 'counter', 'expenses', 'cash', 'masterSalary'],
  limbah: ['wasteSales', 'masterSalary']
};
let rgSudah = {}, rgUrutan = 0, rgAktif = 'dashboard';

async function rgAmbil(key) {
  const semua = [];
  for (let mulai = 0; ; mulai += 1000) {
    const { data, error } = await db.from(RG_TABEL[key]).select('*').range(mulai, mulai + 999);
    if (error) throw error;
    semua.push(...(data || []));
    if (!data || data.length < 1000) break;
  }
  DB[key] = semua;
}
function rgPastikan(page) {
  const perlu = RG_HALAMAN[page] || Object.keys(RG_TABEL);
  return Promise.all(perlu.map(k => rgSudah[k] || (rgSudah[k] = rgAmbil(k).catch(err => { delete rgSudah[k]; throw err; }))));
}

const rgShow = window.showPage;
window.showPage = async function (page) {
  const urutan = ++rgUrutan;
  rgAktif = page;
  const perlu = RG_HALAMAN[page] || Object.keys(RG_TABEL);
  if (perlu.some(k => !rgSudah[k])) showToast('Mengambil data...');
  try { await rgPastikan(page); }
  catch (err) { console.error(err); showToast('Gagal mengambil data. Cek internet lalu buka menu lagi.'); return; }
  if (urutan === rgUrutan) rgShow(page);
};
// Dipanggil setelah menyimpan data: ambil ulang hanya yang dipakai menu tujuan
let rgPertama = true;
window.loadData = async function (target) {
  if (rgPertama && target === 'dashboard') target = 'sales'; // buka langsung di Pendapatan
  rgPertama = false;
  rgSudah = {};
  await window.showPage(target || rgAktif);
};
