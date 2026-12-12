import { notFound } from "next/navigation";
import { AdminDay } from "@/components/admin/AdminDay";
import { isValidDate } from "@/lib/time";
export default async function Page({ params }: { params: Promise<{ date: string }> }) {
  const { date } = await params;
  if (!isValidDate(date)) notFound();
  return <AdminDay date={date} />;
}
