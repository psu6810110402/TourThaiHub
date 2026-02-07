export function RegisterForm() {
  return (
    <form className="space-y-4">
      <input
        type="text"
        placeholder="ชื่อ-นามสกุล"
        className="w-full p-3 border rounded-md"
      />
      <input
        type="email"
        placeholder="อีเมล"
        className="w-full p-3 border rounded-md"
      />
      <input
        type="password"
        placeholder="รหัสผ่าน"
        className="w-full p-3 border rounded-md"
      />
      <input
        type="password"
        placeholder="ยืนยันรหัสผ่าน"
        className="w-full p-3 border rounded-md"
      />
      <button
        type="submit"
        className="w-full p-3 bg-primary text-primary-foreground rounded-md"
      >
        สมัครสมาชิก
      </button>
    </form>
  );
}
