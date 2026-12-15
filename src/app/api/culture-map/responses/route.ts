import { NextRequest, NextResponse } from 'next/server'
import {
  parseSelfAssessmentBody,
  toCultureMapResponseRow,
} from '@/lib/culture-map/self-assessment'
import { getCultureMapSupabase } from '@/lib/culture-map/supabase'

export async function POST(request: NextRequest) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON.' }, { status: 400 })
  }

  const parsed = parseSelfAssessmentBody(body)
  if ('error' in parsed) {
    return NextResponse.json({ error: parsed.error }, { status: 400 })
  }

  let supabase
  try {
    supabase = getCultureMapSupabase()
  } catch {
    return NextResponse.json(
      { error: 'Supabase configuration missing' },
      { status: 500 }
    )
  }

  const { error } = await supabase
    .from('culture_map_responses')
    .insert(toCultureMapResponseRow(parsed))

  if (error) {
    console.error('Culture map response insert failed:', error.code)
    return NextResponse.json(
      { error: 'Failed to save response.' },
      { status: 500 }
    )
  }

  return NextResponse.json({ success: true })
}
