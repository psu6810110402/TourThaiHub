import { NotificationTemplate, formatCurrency } from './base.template';

export class BookingStatusTemplate implements NotificationTemplate {
  constructor(public type: 'BOOKING_APPROVED' | 'BOOKING_REJECTED') {}

  formatMessage(data: {
    bookingCode: string;
    contactName: string;
    contactPhone?: string;
    actionBy: string;
    reason?: string;
  }): string {
    const isApproved = this.type === 'BOOKING_APPROVED';
    const emoji = isApproved ? '✅' : '❌';
    const statusText = isApproved ? 'อนุมัติการจองแล้ว' : 'ปฏิเสธการจองแล้ว';
    const reasonText = data.reason ? `\n<b>หมายเหตุ:</b> ${data.reason}` : '';

    return `
${emoji} <b>${statusText}</b>

<b>รหัสการจอง:</b> ${data.bookingCode}
<b>ผู้จอง:</b> ${data.contactName}${data.contactPhone ? `\n<b>เบอร์โทร:</b> <code>${data.contactPhone}</code>` : ''}
<b>ดำเนินการโดย:</b> ${data.actionBy}${reasonText}

<a href="${process.env.ADMIN_URL || 'http://localhost:3010'}/admin/bookings">ดูประวัติการดำเนินการ</a>
    `;
  }
}
