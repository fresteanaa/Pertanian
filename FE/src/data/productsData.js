// ─── Shared Catalog, Reviews, Articles & Helpers (Frontend PehTani) ─────────

export const INITIAL_PRODUCTS = [
  // Sayuran
  {
    id: 1,
    name: 'Tomat Merah Segar',
    category: 'Sayuran',
    price: 'Rp12.000',
    unit: '/ Kg',
    location: 'Lembang, Jawa Barat',
    sold: '220 kg',
    summary:
      'Tomat segar dari Lembang, Jawa Barat, dengan warna merah cerah dan rasa asam-manis yang seimbang. Cocok untuk dijadikan jus, saus, atau tambahan dalam salad.',
    detailParagraphs: [
      'Tomat merah segar yang dipetik langsung dari kebun di dataran tinggi Lembang.',
      'Dengan rasa asam-manis yang seimbang dan tekstur yang juicy, tomat ini cocok untuk berbagai hidangan, mulai dari salad, saus, hingga jus.',
      'Kaya akan vitamin C dan antioksidan, tomat ini memberikan manfaat kesehatan yang baik dan dapat menunjang kebutuhan harian sayuran segar.',
    ],
    infoPenting: [
      'Dipanen pagi hari (usia simpan 5–7 hari di suhu kulkas).',
      'Minimal pembelian: 1 Kg (dikemas dalam box berventilasi aman).',
      'Pengiriman langsung dari petani mitra Lembang, Jawa Barat.',
    ],
    reviews: [
      {
        id: 'rev-1',
        rating: 5,
        comment:
          'Tomatnya sangat segar dan rasanya enak sekali! Saya gunakan untuk salad, dan hasilnya sangat memuaskan. Pasti akan beli lagi di sini!',
        author: 'mahardika',
      },
      {
        id: 'rev-2',
        rating: 5,
        comment:
          'Pengiriman cepat dan tomat dalam kondisi bagus. Hanya saja ada beberapa yang agak kecil, tapi overall oke!',
        author: 'andi_pratama',
      },
    ],
    relatedIds: [4, 2, 3],
    img: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 2,
    name: 'Cabai Rawit Merah',
    category: 'Sayuran',
    price: 'Rp30.000',
    unit: '/ Kg',
    location: 'Brebes, Jawa Tengah',
    sold: '100 kg',
    summary:
      'Cabai rawit merah pilihan tingkat kepedasan tinggi dari petani Brebes, dipetik segar dan disortir dengan kualitas terbaik.',
    detailParagraphs: [
      'Cabai rawit merah segar hasil panen petani lokal Brebes dengan warna merah menyala dan aroma khas.',
      'Cocok untuk berbagai masakan nusantara, sambal rumahan, hingga kebutuhan usaha kuliner.',
    ],
    infoPenting: [
      'Disortir tanpa tangkai busuk, siap pakai.',
      'Minimal pembelian: 1 Kg.',
      'Dikemas dengan kertas serap lembab agar tidak cepat layu selama pengiriman.',
    ],
    reviews: [
      {
        id: 'rev-201',
        rating: 5,
        comment: 'Pedasnya mantap dan cabainya masih kencang-kencang saat sampai.',
        author: 'siti_aminah',
      },
    ],
    relatedIds: [1, 4, 3],
    img: 'https://images.unsplash.com/photo-1583119022894-919a68a3d0e3?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 3,
    name: 'Wortel Segar',
    category: 'Sayuran',
    price: 'Rp10.000',
    unit: '/ Kg',
    location: 'Bandung, Jawa Barat',
    sold: '250 kg',
    summary:
      'Wortel manis renyah bebas residu pestisida berlebih, langsung dari kebun petani dataran tinggi Bandung.',
    detailParagraphs: [
      'Wortel segar berwarna oranye cerah dengan tekstur renyah dan rasa manis alami.',
      'Sangat baik untuk sup, tumisan, maupun jus harian kaya vitamin A.',
    ],
    infoPenting: [
      'Sudah dicuci bersih dari tanah sebelum pengemasan.',
      'Tahan hingga 2 minggu di lemari pendingin.',
      'Minimal pembelian: 1 Kg.',
    ],
    reviews: [
      {
        id: 'rev-301',
        rating: 5,
        comment: 'Wortelnya manis dan bersih, anak-anak suka dibuat jus.',
        author: 'budi_santoso',
      },
    ],
    relatedIds: [4, 1, 2],
    img: 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 4,
    name: 'Kentang Dieng',
    category: 'Sayuran',
    price: 'Rp15.000',
    unit: '/ Kg',
    location: 'Wonosobo, Jawa Tengah',
    sold: '200 kg',
    summary:
      'Kentang kuning Dieng berkualitas super dengan tekstur pulen, ideal untuk goreng, panggang, maupun sup.',
    detailParagraphs: [
      'Kentang Dieng pilihan ukuran seragam yang dibudidayakan di lahan subur pegunungan Wonosobo.',
      'Tekstur dagingnya lembut dan pulen saat dimasak, tidak mudah hancur saat direbus.',
    ],
    infoPenting: [
      'Ukuran rata-rata 6–8 buah per kilogram.',
      'Simpan di tempat kering, sejuk, dan tidak terkena sinar matahari langsung.',
      'Minimal pembelian: 1 Kg.',
    ],
    reviews: [
      {
        id: 'rev-401',
        rating: 5,
        comment: 'Kentangnya pulen banget dan bersih, cocok buat perkedel dan kentang goreng.',
        author: 'ratna_dewi',
      },
    ],
    relatedIds: [1, 2, 3],
    img: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 5,
    name: 'Tomat Segar',
    category: 'Sayuran',
    price: 'Rp12.000',
    unit: '/ Kg',
    location: 'Lembang, Jawa Barat',
    sold: '220 kg',
    summary:
      'Tomat segar pilihan langsung dari kebun petani Lembang, dikirim dalam kemasan aman dan rapi.',
    detailParagraphs: [
      'Tomat sayur segar berukuran seragam untuk kebutuhan masak sehari-hari.',
      'Dipetik saat tingkat kematangan optimal agar tetap segar sampai ke rumah Anda.',
    ],
    infoPenting: [
      'Minimal pembelian: 1 Kg.',
      'Pengiriman setiap hari kerja dari kebun mitra Lembang.',
    ],
    reviews: [
      {
        id: 'rev-501',
        rating: 5,
        comment: 'Harga terjangkau dan kondisinya masih segar.',
        author: 'mahardika',
      },
    ],
    relatedIds: [1, 4, 3],
    img: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80',
  },
  // Buah-Buahan
  {
    id: 6,
    name: 'Pisang Cavendish',
    category: 'Buah-Buahan',
    price: 'Rp20.000',
    unit: '/ Kg',
    location: 'Lampung, Sumatera',
    sold: '280 kg',
    summary:
      'Pisang Cavendish manis bertekstur lembut, matang alami dan kaya nutrisi untuk camilan sehat keluarga.',
    detailParagraphs: [
      'Pisang Cavendish kualitas ekspor dari perkebunan Lampung dengan kulit kuning mulus.',
      'Kaya kalium dan serat, ideal dikonsumsi langsung atau dijadikan smoothie.',
    ],
    infoPenting: [
      'Dikirim pada tingkat kematangan 80% agar aman selama pengiriman.',
      'Minimal pembelian: 1 Kg (sekitar 1 sisir kecil).',
    ],
    reviews: [
      {
        id: 'rev-601',
        rating: 5,
        comment: 'Pisangnya manis, mulus, dan tidak memar saat diterima.',
        author: 'andi_pratama',
      },
    ],
    relatedIds: [7, 8, 9],
    img: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 7,
    name: 'Mangga Harum Manis',
    category: 'Buah-Buahan',
    price: 'Rp30.000',
    unit: '/ Kg',
    location: 'Indramayu, Jawa Barat',
    sold: '150 kg',
    summary:
      'Mangga Harum Manis khas Indramayu dengan daging buah tebal, harum, dan rasa manis legit.',
    detailParagraphs: [
      'Dipetik langsung dari pohon tua di kebun Indramayu yang terkenal menghasilkan mangga manis beraroma kuat.',
      'Serat halus dan biji tipis membuat porsi daging buah lebih banyak.',
    ],
    infoPenting: [
      'Isi 2–3 buah per kilogram.',
      'Matang pohon alami tanpa karbit.',
    ],
    reviews: [
      {
        id: 'rev-701',
        rating: 5,
        comment: 'Manis banget dan wanginya kerasa begitu dus dibuka!',
        author: 'mahardika',
      },
    ],
    relatedIds: [6, 8, 9],
    img: 'https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 8,
    name: 'Apel Malang',
    category: 'Buah-Buahan',
    price: 'Rp25.000',
    unit: '/ Kg',
    location: 'Malang, Jawa Timur',
    sold: '150 kg',
    summary:
      'Apel Malang segar renyah dengan perpaduan rasa manis dan sedikit asam menyegarkan.',
    detailParagraphs: [
      'Apel segar dari kebun Batu–Malang yang ditanam di udara sejuk pegunungan.',
      'Cocok dimakan langsung atau diolah menjadi pai apel dan jus segar.',
    ],
    infoPenting: [
      'Isi 6–8 buah per kilogram.',
      'Tahan hingga 2 minggu di dalam kulkas.',
    ],
    reviews: [],
    relatedIds: [6, 7, 9],
    img: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 9,
    name: 'Jeruk Medan',
    category: 'Buah-Buahan',
    price: 'Rp20.000',
    unit: '/ Kg',
    location: 'Medan, Sumatera Utara',
    sold: '300 kg',
    summary:
      'Jeruk Medan manis berair banyak, langsung dari kebun petani Sumatera Utara.',
    detailParagraphs: [
      'Jeruk pilihan dengan kadar air melimpah dan rasa manis segar.',
      'Sumber vitamin C alami untuk menjaga daya tahan tubuh keluarga.',
    ],
    infoPenting: [
      'Isi 7–9 buah per kilogram.',
      'Dikemas rapi dengan pelindung busa.',
    ],
    reviews: [],
    relatedIds: [6, 7, 8],
    img: 'https://images.unsplash.com/photo-1611080626919-7cf5a9dbab5b?auto=format&fit=crop&w=600&q=80',
  },
  // Rempah-Rempah
  {
    id: 10,
    name: 'Jahe Merah Segar',
    category: 'Rempah-Rempah',
    price: 'Rp28.000',
    unit: '/ Kg',
    location: 'Boyolali, Jawa Tengah',
    sold: '140 kg',
    summary:
      'Jahe merah rimpang pilihan beraroma kuat dan hangat, cocok untuk minuman herbal maupun bumbu dapur.',
    detailParagraphs: [
      'Jahe merah tua dengan kandungan gingerol tinggi, memberikan rasa pedas hangat yang khas.',
      'Cocok diolah menjadi wedang jahe, jamu tradisional, atau bumbu masakan.',
    ],
    infoPenting: [
      'Dipanen cukup umur sehingga rimpang padat dan tidak keriput.',
      'Simpan di tempat kering dan sejuk.',
    ],
    reviews: [],
    relatedIds: [11, 1, 4],
    img: 'https://images.unsplash.com/photo-1615485500704-8e990f9900f7?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 11,
    name: 'Kunyit Kuning Segar',
    category: 'Rempah-Rempah',
    price: 'Rp16.000',
    unit: '/ Kg',
    location: 'Bantul, Yogyakarta',
    sold: '195 kg',
    summary:
      'Kunyit segar berkualitas tinggi dengan warna pekat alami, dipanen langsung dari lahan petani Bantul.',
    detailParagraphs: [
      'Rimpang kunyit kuning segar kaya kurkumin alami untuk bumbu masakan dan jamu kunyit asam.',
      'Sudah dibersihkan dan disortir sebelum pengiriman.',
    ],
    infoPenting: [
      'Minimal pembelian: 1 Kg.',
      'Simpan di suhu ruang sejuk atau chiller.',
    ],
    reviews: [],
    relatedIds: [10, 2, 3],
    img: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=600&q=80',
  },
];

export const ARTICLES = [
  {
    id: 1,
    title: 'Panduan Memilih Buah Segar',
    desc: 'Artikel ini memberikan panduan mudah dalam memilih buah yang matang dan segar di pasar atau supermarket, serta tips-tips buat mendapatkan yang berkualitas.',
    fullText:
      'Memilih buah yang segar dapat dilihat dari warna kulit yang merata, aroma alami yang harum, serta tekstur yang tidak terlalu lembek atau memar. Dengan membeli langsung dari petani di PehTani, buah dipetik mendekati waktu panen optimal sehingga kesegaran dan nutrisinya tetap terjaga.',
    img: 'https://images.unsplash.com/photo-1519996529931-28324d5a630e?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 2,
    title: 'Manfaat Konsumsi Organik',
    desc: 'Temukan berbagai manfaat kesehatan dari makanan organik bagi kesehatan dan lingkungan, serta perbedaan antara produk organik dan konvensional.',
    fullText:
      'Produk pertanian yang dikelola secara organik membantu mengurangi paparan residu kimia sintetis, menjaga kesuburan tanah jangka panjang, serta mendukung praktik pertanian berkelanjutan oleh petani lokal Indonesia.',
    img: 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 3,
    title: 'Cara Memasak Sehat',
    desc: 'Belajar teknik memasak sehat yang mempertahankan nutrisi makanan, dan tips-tips meminimalisir penggunaan minyak, garam, dan bahan tambahan yang berlebihan.',
    fullText:
      'Teknik memasak seperti mengukus, merebus singkat (blanching), atau menumis dengan sedikit minyak zaitun membantu mempertahankan vitamin larut air pada sayuran segar seperti tomat, wortel, dan bayam.',
    img: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=600&q=80',
  },
];

export function parsePriceNumber(priceStr) {
  const numeric = String(priceStr || '').replace(/[^\d]/g, '');
  return Number(numeric) || 0;
}

export function formatSoldValue(soldStr) {
  if (!soldStr) return '0 kg';
  return String(soldStr).replace(/^Terjual\s*:?\s*/i, '');
}

export function normalizeCategory(cat) {
  if (!cat) return 'Sayuran';
  const lower = String(cat).toLowerCase();
  if (lower.includes('buah')) return 'Buah-Buahan';
  if (lower.includes('rempah')) return 'Rempah-Rempah';
  return 'Sayuran';
}

export function getProductById(id, list = INITIAL_PRODUCTS) {
  const numericId = Number(id);
  return list.find((p) => Number(p.id) === numericId) || list[0];
}

export function getRelatedProducts(product, list = INITIAL_PRODUCTS, limit = 3) {
  if (!product) return list.slice(0, limit);
  if (Array.isArray(product.relatedIds) && product.relatedIds.length > 0) {
    const mapped = product.relatedIds
      .map((rid) => list.find((item) => item.id === rid))
      .filter(Boolean);
    if (mapped.length >= limit) return mapped.slice(0, limit);
  }
  return list.filter((p) => p.id !== product.id).slice(0, limit);
}
