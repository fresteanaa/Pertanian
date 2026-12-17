import { NextResponse } from 'next/server';
import { findFarmerOrder } from '../../../../../lib/farmerOrdersStore';

// GET /api/farmer/orders/[id] - Mengambil detail pesanan petani
export async function GET(_request, { params }) {
  const { id } = params;
  const order = findFarmerOrder(id);

  if (!order) {
    return NextResponse.json(
      { message: 'Detail pesanan tidak ditemukan.' },
      { status: 404 }
    );
  }

  return NextResponse.json({
    status: 'success',
    data: order,
  });
}

// PATCH /api/farmer/orders/[id] - Mengonfirmasi / memperbarui status pesanan
export async function PATCH(request, { params }) {
  try {
    const { id } = params;
    const order = findFarmerOrder(id);

    if (!order) {
      return NextResponse.json(
        { message: 'Detail pesanan tidak ditemukan.' },
        { status: 404 }
      );
    }

    let body = {};
    try {
      body = await request.json();
    } catch {
      body = {};
    }

    order.status = body.status || 'Dikonfirmasi';

    return NextResponse.json({
      message: `Pesanan ${id} berhasil dikonfirmasi!`,
      data: order,
    });
  } catch (error) {
    return NextResponse.json(
      { message: 'Gagal memperbarui status pesanan.', error: error.message },
      { status: 500 }
    );
  }
}
