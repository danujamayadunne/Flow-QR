'use client'

import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Download } from 'lucide-react'

interface QRCode {
  qr_id: string
  qr_value: string
  qr_image_url: string
  created_at: string
}

const ITEMS_PER_PAGE = 9

export default function PastQRPage() {
  const [qrCodes, setQRCodes] = useState<QRCode[]>([])
  const [selectedQR, setSelectedQR] = useState<QRCode | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [editedUrl, setEditedUrl] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const supabase = createClient()

  const fetchQRCodes = useCallback(async (pageNum: number) => {
    setIsLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      setIsLoading(false)
      return
    }

    const from = (pageNum - 1) * ITEMS_PER_PAGE
    const to = from + ITEMS_PER_PAGE - 1

    const { data, error, count } = await supabase
      .from('qr-code')
      .select('*', { count: 'exact' })
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .range(from, to)

    if (error) {
      console.error('Error fetching QR codes:', error)
      return
    }

    if (pageNum === 1) {
      setQRCodes(data || [])
    } else {
      setQRCodes(prev => [...prev, ...(data || [])])
    }

    setHasMore((count || 0) > to)
    setIsLoading(false)
  }, [supabase])

  useEffect(() => {
    fetchQRCodes(page)
  }, [page, fetchQRCodes])

  const updateQRCode = useCallback(async () => {
    if (!selectedQR) return

    const { error } = await supabase
      .from('qr-code')
      .update({ qr_value: editedUrl })
      .eq('qr_id', selectedQR.qr_id)

    if (error) {
      console.error('Error updating QR code:', error)
      return
    }

    setQRCodes(prev => prev.map(qr =>
      qr.qr_id === selectedQR.qr_id ? { ...qr, qr_value: editedUrl } : qr
    ))
    setSelectedQR(prev => prev ? { ...prev, qr_value: editedUrl } : null)
    setIsEditing(false)
  }, [selectedQR, editedUrl, supabase])

  const handleLoadMore = useCallback(() => {
    if (!isLoading && hasMore) {
      setPage(prev => prev + 1)
    }
  }, [isLoading, hasMore])

  const handleDownload = useCallback(async (qr: QRCode) => {
    try {
      const response = await fetch(qr.qr_image_url)
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `qr-code-${qr.qr_id}.png`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Error downloading QR code:', error)
    }
  }, [])

  const renderQRCode = useCallback((qr: QRCode) => (
    <div
      key={qr.qr_id}
      className="border rounded-xl p-4 hover:shadow-md transition-shadow cursor-pointer"
      onClick={() => {
        setSelectedQR(qr)
        setEditedUrl(qr.qr_value)
        setIsEditing(false)
      }}
    >
      <div className="flex justify-center mb-4">
        <img 
          src={qr.qr_image_url} 
          alt="QR Code" 
          className="w-[150px] h-[150px]"
          loading="lazy"
        />
      </div>
      <p className="text-sm text-gray-600 truncate">{qr.qr_value}</p>
      <p className="text-xs text-gray-400 mt-4">
        Created: {new Date(qr.created_at).toLocaleDateString()}
      </p>
    </div>
  ), [])

  const renderSkeleton = useCallback((index: number) => (
    <div
      key={index}
      className="border rounded-lg p-4"
    >
      <div className="flex justify-center mb-4">
        <Skeleton className="w-[150px] h-[150px]" />
      </div>
      <Skeleton className="h-4 w-3/4 mb-2" />
      <Skeleton className="h-3 w-1/2" />
    </div>
  ), [])

  return (
    <div className="container mx-auto py-8 p-9">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading && page === 1
          ? Array.from({ length: 6 }).map((_, index) => renderSkeleton(index))
          : qrCodes.map(renderQRCode)
        }
      </div>

      {hasMore && (
        <div className="flex justify-center mt-8">
          <Button 
            onClick={handleLoadMore}
            disabled={isLoading}
            variant="outline"
          >
            {isLoading ? 'Loading...' : 'Load More'}
          </Button>
        </div>
      )}

      <Dialog open={!!selectedQR} onOpenChange={() => setSelectedQR(null)}>
        <DialogContent className="rounded-xl">
          <DialogHeader>
            <DialogTitle>QR Code Details</DialogTitle>
          </DialogHeader>

          <div className="flex justify-center my-4 relative group">
            {selectedQR && (
              <>
                <img 
                  src={selectedQR.qr_image_url} 
                  alt="QR Code" 
                  className="w-[150px] h-[150px]"
                  loading="lazy"
                />
                <Button
                  onClick={(e) => {
                    e.stopPropagation()
                    handleDownload(selectedQR)
                  }}
                  className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 
                           bg-black text-white px-4 py-2 rounded-lg opacity-0 group-hover:opacity-100 
                           transition-opacity duration-200 hover:bg-black"
                >
                  <Download className="w-5 h-5" /> Download
                </Button>
              </>
            )}
          </div>

          {isEditing ? (
            <div className="space-y-4">
              <Input
                value={editedUrl}
                onChange={(e) => setEditedUrl(e.target.value)}
                placeholder="Enter new URL"
              />
              <DialogFooter>
                <Button variant="outline" onClick={() => {
                  setIsEditing(false)
                  if (selectedQR) {
                    setEditedUrl(selectedQR.qr_value)
                  }
                }}>
                  Cancel
                </Button>
                <Button onClick={updateQRCode}>Save Changes</Button>
              </DialogFooter>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-gray-600 break-all text-center">{selectedQR?.qr_value}</p>
              <DialogFooter className="pt-5">
                <Button variant="outline" onClick={() => setIsEditing(true)}>
                  Edit URL
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
