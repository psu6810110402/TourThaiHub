import { NotificationTemplate, formatCurrency } from './base.template';

export class RefundRequestedTemplate implements NotificationTemplate {
  type = 'REFUND_REQUESTED';

  formatMessage(data: {
    bookingCode: string;
    userName: string;
    reason: string;
    amount: number | { toNumber?: () => number };
    currency?: string;
  }): string {
    const amount = typeof data.amount === 'number'
      ? data.amount
      : (data.amount as any)?.toNumber
        ? (data.amount as any).toNumber()
        : Number(data.amount);

    return `
🔴 <b>ขอคืนเงิน (Refund Request)</b>

<b>รหัสการจอง:</b> ${data.bookingCode}
<b>ผู้ขอ:</b> ${data.userName}
<b>ยอดเงิน:</b> ${formatCurrency(amount)}
<b>เหตุผล:</b> ${data.reason || 'ไม่ระบุ'}

⚠️ กรุณาตรวจสอบและดำเนินการ
<a href="${process.env.ADMIN_URL || 'http://localhost:3010'}/admin/bookings">ไปหน้าจัดการ</a>
    `;
  }
}
