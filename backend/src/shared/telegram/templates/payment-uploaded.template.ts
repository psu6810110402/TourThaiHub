import { NotificationTemplate, formatCurrency } from './base.template';

export class PaymentUploadedTemplate implements NotificationTemplate {
  type = 'PAYMENT_UPLOADED';

  formatMessage(data: {
    bookingCode: string;
    contactName: string;
    contactPhone: string;
    netPrice: number;
    autoApproved: boolean;
    confidence?: number;
  }): string {
    const status = data.autoApproved 
      ? '✅ <b>ยืนยันอัตโนมัติ (AI Approved)</b>' 
      : '⏳ <b>รอการตรวจสอบ (Waiting Review)</b>';
    
    const confidenceScore = data.confidence 
      ? `\n<b>ความเชื่อมั่น:</b> ${(data.confidence * 100).toFixed(1)}%` 
      : '';

    return `
🧾 <b>มีการแจ้งชำระเงินเข้ามาใหม่!</b>

<b>รหัสการจอง:</b> ${data.bookingCode}
<b>ผู้จอง:</b> ${data.contactName}
<b>เบอร์โทร:</b> <code>${data.contactPhone}</code>
<b>ยอดที่ต้องชำระ:</b> ${formatCurrency(data.netPrice)}
<b>สถานะ:</b> ${status}${confidenceScore}

<a href="${process.env.ADMIN_URL || 'http://localhost:3010'}/admin/bookings">ตรวจรับสลิปเงิน</a>
    `;
  }
}
