import { NotificationTemplate, formatCurrency, formatDate } from './base.template';

export class BookingCreatedTemplate implements NotificationTemplate {
  type = 'BOOKING_CREATED';

  formatMessage(data: {
    bookingCode: string;
    tourName: string;
    contactName: string;
    contactPhone: string;
    totalPeople: number;
    netPrice: number;
    scheduleDate: Date | string;
  }): string {
    return `
🎉 <b>มีการจองใหม่! (New Booking)</b>

<b>รหัสการจอง:</b> ${data.bookingCode}
<b>ทัวร์:</b> ${data.tourName}
<b>ผู้จอง:</b> ${data.contactName}
<b>เบอร์โทร:</b> <code>${data.contactPhone}</code>
<b>จำนวน:</b> ${data.totalPeople} ท่าน
<b>ยอดชำระ:</b> ${formatCurrency(data.netPrice)}
<b>วันที่เดินทาง:</b> ${formatDate(data.scheduleDate)}

<a href="${process.env.ADMIN_URL || 'http://localhost:3010'}/admin/bookings">ดูรายละเอียดในระบบ Admin</a>
    `;
  }
}
