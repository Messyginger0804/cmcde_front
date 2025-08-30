export default function DashboardHeader({ title }) {
  return (
    <div className="flex items-center justify-center mb-6">
      <h1 className="text-3xl font-bold text-white flex items-center gap-4">
        <img src="/logo.jpeg" alt="Logo" width={48} height={48} className="rounded-full" />
        {title}
      </h1>
    </div>
  )
}

