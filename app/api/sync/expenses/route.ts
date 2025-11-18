import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const expenseData = await request.json();

    // TODO: Integrate with your cloud backend
    console.log('Syncing expense:', expenseData);

    return NextResponse.json({ success: true, message: 'Expense synced' });
  } catch (error) {
    console.error('Expense sync error:', error);
    return NextResponse.json({ success: false, error: 'Sync failed' }, { status: 500 });
  }
}
