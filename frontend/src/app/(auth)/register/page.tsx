export default function RegisterPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-center mb-6">สมัครสมาชิก</h1>
      <form className="space-y-4">
        <input
          type="text"
          placeholder="ชื่อ"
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
        <button
          type="submit"
          className="w-full p-3 bg-primary text-primary-foreground rounded-md"
        >
          สมัครสมาชิก
        </button>
      </form>
    </div>
  );
}
