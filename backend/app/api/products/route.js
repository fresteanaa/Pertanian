import { NextResponse } from 'next/server';

// Data produk pertanian
const products = [
  {
    id: 1,
    name: 'Tomat Merah Segar',
    category: 'Sayuran',
    price: 'Rp12.000',
    unit: '/ Kg',
    location: 'Lembang, Jawa Barat',
    sold: '220 kg',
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
    img: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80',
  },
];

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const search = (searchParams.get('search') || '').trim().toLowerCase();
  const kategori = (searchParams.get('kategori') || '').trim().toLowerCase();

  const terms = search.split(/\s+/).filter(Boolean);

  const filtered = products.filter((item) => {
    const haystack = `${item.name} ${item.location} ${item.category}`.toLowerCase();
    const matchSearch = terms.length > 0 ? terms.every((t) => haystack.includes(t)) : true;
    const matchCat = kategori ? item.category.toLowerCase().includes(kategori) : true;
    return matchSearch && matchCat;
  });

  return NextResponse.json({
    status: 'success',
    count: filtered.length,
    data: filtered,
  });
}

export async function POST(request) {
  try {
    const newProduct = await request.json();
    const created = {
      id: products.length + 1,
      ...newProduct,
    };
    products.push(created);

    return NextResponse.json(
      { message: 'Produk berhasil ditambahkan!', data: created },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { message: 'Gagal menambahkan produk.', error: error.message },
      { status: 500 }
    );
  }
}
