// In-memory store untuk pesanan masuk petani (shared antar route handlers)
const DEFAULT_ORDERS = [
  {
    id: 'ORD-101',
    buyerName: 'Ramayuda Mahardika',
    productName: 'Tomat Merah Segar',
    productImg:
      'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=400&q=80',
    unitPrice: 12000,
    quantityKg: 2,
    quantity: '2 Kg',
    productSubtotal: 24000,
    shippingFee: 1000,
    handlingFee: 2500,
    totalPayment: 27500,
    totalPrice: 'Rp27.500',
    status: 'Menunggu Konfirmasi Petani',
    orderDate: '16 Nov 2026, 14:30 WIB',
    location: 'Bandung, Jawa Barat',
    payment: {
      method: 'Transfer Bank',
      paymentNumber: '31231241251556132',
      accountNumber: '1238851789',
      bankName: 'BCA',
      accountHolder: 'Ramayuda Mahardika',
    },
    shipping: {
      phone: '082377384325',
      recipientName: 'Ramayuda Mahardika',
      fullAddress: 'Jl. Yos Sudarso, No. 12',
      city: 'Bandar Lampung',
      postalCode: '35228',
      farmerNote: 'Pastikan tomat dalam kondisi segar, tanpa lecet.',
      courierNote: 'Tinggalkan di pos satpam jika saya sedang tidak di rumah.',
    },
  },
  {
    id: 'ORD-102',
    buyerName: 'Siti Aminah',
    productName: 'Cabai Rawit Merah',
    productImg:
      'https://images.unsplash.com/photo-1583119022894-919a68a3d0e3?auto=format&fit=crop&w=400&q=80',
    unitPrice: 30000,
    quantityKg: 5,
    quantity: '5 Kg',
    productSubtotal: 150000,
    shippingFee: 1000,
    handlingFee: 2500,
    totalPayment: 153500,
    totalPrice: 'Rp153.500',
    status: 'Menunggu Konfirmasi Petani',
    orderDate: '16 Nov 2026, 16:15 WIB',
    location: 'Semarang, Jawa Tengah',
    payment: {
      method: 'Transfer Bank',
      paymentNumber: '31231241251559801',
      accountNumber: '8820194421',
      bankName: 'Mandiri',
      accountHolder: 'Siti Aminah',
    },
    shipping: {
      phone: '081298765432',
      recipientName: 'Siti Aminah',
      fullAddress: 'Jl. Pandanaran No. 45',
      city: 'Semarang',
      postalCode: '50241',
      farmerNote: 'Pilih cabai yang masih segar dan bertangkai.',
      courierNote: 'Hubungi nomor penerima saat tiba.',
    },
  },
  {
    id: 'ORD-103',
    buyerName: 'Budi Santoso',
    productName: 'Tomat Merah Segar',
    productImg:
      'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=400&q=80',
    unitPrice: 12000,
    quantityKg: 15,
    quantity: '15 Kg',
    productSubtotal: 180000,
    shippingFee: 1000,
    handlingFee: 2500,
    totalPayment: 183500,
    totalPrice: 'Rp183.500',
    status: 'Dikonfirmasi',
    orderDate: '15 Nov 2026, 10:00 WIB',
    location: 'Jakarta Selatan',
    payment: {
      method: 'Transfer Bank',
      paymentNumber: '31231241251551104',
      accountNumber: '4510928311',
      bankName: 'BRI',
      accountHolder: 'Budi Santoso',
    },
    shipping: {
      phone: '085611223344',
      recipientName: 'Budi Santoso',
      fullAddress: 'Jl. Kemang Raya No. 88',
      city: 'Jakarta Selatan',
      postalCode: '12730',
      farmerNote: 'Kemas dengan kotak kardus berventilasi.',
      courierNote: 'Kirim sebelum jam 5 sore.',
    },
  },
];

export const incomingOrders = [...DEFAULT_ORDERS];

export function findFarmerOrder(orderId) {
  return incomingOrders.find((o) => String(o.id) === String(orderId)) || null;
}

export function addFarmerOrder(payload) {
  const created = {
    id: payload.id || `ORD-${Date.now().toString().slice(-4)}`,
    buyerName: payload.buyerName || payload.shipping?.recipientName || 'Pembeli',
    productName: payload.productName || 'Produk Pertanian',
    productImg:
      payload.productImg ||
      payload.img ||
      'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=400&q=80',
    unitPrice: Number(payload.unitPrice) || 12000,
    quantityKg: Number(payload.quantityKg) || 1,
    quantity: payload.quantity || `${Number(payload.quantityKg) || 1} Kg`,
    productSubtotal: Number(payload.productSubtotal) || 0,
    shippingFee: Number(payload.shippingFee ?? 1000),
    handlingFee: Number(payload.handlingFee ?? 2500),
    totalPayment: Number(payload.totalPayment) || 0,
    totalPrice: payload.totalPrice || 'Rp0',
    status: payload.status || 'Menunggu Konfirmasi Petani',
    orderDate: payload.orderDate || 'Baru saja',
    location: payload.location || payload.shipping?.city || '-',
    payment: payload.payment || {
      method: 'Transfer Bank',
      paymentNumber: `312312412515${Date.now().toString().slice(-5)}`,
      accountNumber: '1238851789',
      bankName: 'BCA',
      accountHolder: payload.buyerName || payload.shipping?.recipientName || 'Pembeli',
    },
    shipping: payload.shipping || {
      phone: payload.phone || '-',
      recipientName: payload.buyerName || '-',
      fullAddress: payload.address || '-',
      city: payload.location || '-',
      postalCode: payload.postalCode || '-',
      farmerNote: payload.farmerNote || '-',
      courierNote: payload.courierNote || '-',
    },
  };

  incomingOrders.unshift(created);
  return created;
}
