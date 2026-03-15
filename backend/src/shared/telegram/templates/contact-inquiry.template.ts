import { NotificationTemplate } from './base.template';

export class ContactInquiryTemplate implements NotificationTemplate {
  type = 'CONTACT_INQUIRY';

  formatMessage(data: {
    name: string;
    email: string;
    phone?: string;
    subject: string;
    message: string;
  }): string {
    return `
📩 <b>มีการติดต่อใหม่ (New Inquiry)</b>

<b>ชื่อ:</b> ${data.name}
<b>อีเมล:</b> ${data.email}${data.phone ? `\n<b>เบอร์โทร:</b> <code>${data.phone}</code>` : ''}
<b>หัวข้อ:</b> ${data.subject}

<b>ข้อความ:</b>
<i>${data.message}</i>

<a href="${process.env.ADMIN_URL || 'http://localhost:3010'}/admin/contacts">จัดการข้อความติดต่อ</a>
    `;
  }
}
