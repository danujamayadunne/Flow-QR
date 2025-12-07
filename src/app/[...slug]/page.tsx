'use client'

import { useEffect, use } from 'react';
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'

export default function RedirectPage(props: { params: Promise<{ slug: string[] }> }) {
  const params = use(props.params);
  const router = useRouter()
  const qrId = params.slug[0]

  useEffect(() => {
    async function redirectToUrl() {
      console.log('QR ID:', qrId)
      const supabase = createClient()
      const { data, error } = await supabase
        .from('qr-code')
        .select('qr_value')
        .eq('qr_url', `http://localhost:3000/${qrId}`)
        .single()

      if (error || !data) {
        window.location.href = '/'
        return
      }

      window.location.href = data.qr_value
    }

    redirectToUrl()
  }, [qrId, router])

  return null
} 