import { redirect } from 'next/navigation'

interface Props { params: Promise<{ id: string }> }

export default async function ProyectoPage({ params }: Props) {
  const { id } = await params
  redirect(`/proyecto/${id}/tablero`)
}
