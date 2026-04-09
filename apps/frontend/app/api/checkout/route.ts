import { NextResponse } from 'next/server';
import { fetchWithTimeout, getServerApiBaseUrl } from '../../../lib/api-runtime';

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (!Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json(
        { message: 'Add at least one item before checking out.' },
        { status: 400 },
      );
    }

    if (typeof body.phone !== 'string' || body.phone.trim().length === 0) {
      return NextResponse.json(
        { message: 'A valid phone number is required for mobile money checkout.' },
        { status: 400 },
      );
    }

    const orderResponse = await fetchWithTimeout(`${getServerApiBaseUrl()}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });
    const orderPayload = await orderResponse.json();

    if (!orderResponse.ok) {
      return NextResponse.json(orderPayload, { status: orderResponse.status });
    }

    if (!orderPayload?.id || !orderPayload?.orderNumber) {
      return NextResponse.json(
        { message: 'Checkout could not be completed. Please try again.' },
        { status: 502 },
      );
    }

    const paymentResponse = await fetchWithTimeout(
      `${getServerApiBaseUrl()}/payments/initiate`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          orderId: orderPayload.id,
          provider: 'MTN_MOMO',
          msisdn: body.phone,
        }),
      },
    );
    const paymentPayload = await paymentResponse.json();

    if (!paymentResponse.ok) {
      return NextResponse.json(paymentPayload, { status: paymentResponse.status });
    }

    return NextResponse.json({
      order: {
        id: orderPayload.id,
        orderNumber: orderPayload.orderNumber,
        totalAmount: orderPayload.totalAmount,
      },
      payment: paymentPayload,
    });
  } catch {
    return NextResponse.json(
      { message: 'Checkout is temporarily unavailable. Please try again shortly.' },
      { status: 503 },
    );
  }
}
