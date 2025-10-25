import Sidebar from '@/components/Sidebar'
import PageEditor from '@/components/PageEditor'

export default function PageView({ params }: { params: { id: string } }) {
  return (
    <div className="flex h-screen">
      <Sidebar currentPageId={params.id} />
      <PageEditor pageId={params.id} />
    </div>
  )
}
