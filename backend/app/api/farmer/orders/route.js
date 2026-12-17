import { NextResponse } from 'next/server';
import {
  incomingOrders,
  findFarmerOrder,
  addFarmerOrder,
} from '../../../../lib/farmerOrdersStore';

// GET /api/farmer/orders - Mengambil daftar pesanan masuk (atau satu pesanan via ?id=)
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  if (id) {
    const order = findFarmerOrder(id);
    if (!order) {
      return NextResponse.json(
        { message: 'Pesanan tidak ditemukan.' },
        { status: 404 }
      );
    }
    return NextResponse.json({
      status: 'success',
      data: order,
    });
  }

  return NextResponse.json({
    status: 'success',
    count: incomingOrders.length,
    data: incomingOrders,
  });
}

// POST /api/farmer/orders - Mencatat pesanan baru dari pembeli
export async function POST(request) {
  try {
    const body = await request.json();
    const created = addFarmerOrder(body);

    return NextResponse.json(
      {
        message: 'Pesanan berhasil diteruskan ke petani.',
        data: created,
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { message: 'Gagal menyimpan pesanan.', error: error.message },
      { status: 500 }
    );
  }
}

// PATCH /api/farmer/orders - Mengonfirmasi pesanan
export async function PATCH(request) {
  try {
    const { orderId, status } = await request.json();

    const order = findFarmerOrder(orderId);
    if (!order) {
      return NextResponse.json(
        { message: 'Pesanan tidak ditemukan.' },
        { status: 404 }
      );
    }

    order.status = status || 'Dikonfirmasi';

    return NextResponse.json({
      message: `Pesanan ${orderId} berhasil dikonfirmasi!`,
      data: order,
    });
  } catch (error) {
    return NextResponse.json(
      { message: 'Gagal mengonfirmasi pesanan.', error: error.message },
      { status: 500 }
    );
  }
}
